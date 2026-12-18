package edu.hawaii.its.groupings.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verifyNoInteractions;

import java.io.IOException;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.Objects;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.AppenderBase;
import jakarta.servlet.ServletContext;
import jakarta.servlet.http.HttpServletResponse;

import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import edu.hawaii.its.groupings.configuration.SpringBootWebApplication;
import edu.hawaii.its.groupings.service.EmailService;

@ActiveProfiles("localTest")
@SpringBootTest(classes = SpringBootWebApplication.class,
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
                "test.disconnect.response-writer=true"
        })
class TestClientDisconnectResolver {
    private static final String STREAM_PATH = "/announcements/test-disconnect";

    @LocalServerPort
    private int port;

    @Autowired
    private ResponseWriter writer;

    @Autowired
    private ServletContext servletContext;

    @MockitoBean
    private EmailService emailService;

    @Test
    @DirtiesContext
    void logsClientDisconnectWithoutSendingErrorEmail() throws Exception {
        String requestPath = servletContext.getContextPath() + STREAM_PATH;
        var warningLogged = new CountDownLatch(1);
        Logger logger = (Logger) LoggerFactory.getLogger(ClientDisconnectResolver.class);
        AppenderBase<ILoggingEvent> appender = new AppenderBase<>() {
            @Override
            protected void append(ILoggingEvent event) {
                if (Level.WARN.equals(event.getLevel()) && Objects.equals(event.getThrowableProxy(), null)
                        && event.getFormattedMessage().equals("Client disconnected during GET " + requestPath)) {
                    warningLogged.countDown();
                }
            }
        };
        appender.start();
        logger.addAppender(appender);

        try {
            try (Socket client = new Socket("127.0.0.1", port)) {
                client.setSoTimeout(5000);
                client.setSoLinger(true, 0);
                client.getOutputStream().write(("GET " + requestPath + " HTTP/1.1\r\n"
                        + "Host: localhost\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
                // Wait for the committed response before closing with a TCP reset.
                assertEquals("HTTP/1.1 200", new String(client.getInputStream().readNBytes(12),
                        StandardCharsets.US_ASCII));
            } finally {
                writer.clientClosed.countDown();
            }

            assertTrue(warningLogged.await(5, TimeUnit.SECONDS), "Expected a disconnect warning without a stack trace");
            verifyNoInteractions(emailService);
        } finally {
            logger.detachAppender(appender);
            appender.stop();
        }
    }

    @ConditionalOnProperty(name = "test.disconnect.response-writer", havingValue = "true")
    @RestController
    static class ResponseWriter {
        private final CountDownLatch clientClosed = new CountDownLatch(1);

        @GetMapping(STREAM_PATH)
        void writeResponse(HttpServletResponse response) throws IOException, InterruptedException {
            var output = response.getOutputStream();
            output.write('a');
            response.flushBuffer();

            if (!clientClosed.await(5, TimeUnit.SECONDS)) {
                throw new IllegalStateException("Test client did not close its socket");
            }

            byte[] chunk = new byte[8192];
            for (int i = 0; i < 32; i++) {
                output.write(chunk);
                output.flush();
            }
        }
    }
}
