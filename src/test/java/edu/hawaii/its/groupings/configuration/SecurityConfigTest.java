package edu.hawaii.its.groupings.configuration;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.model;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrlPattern;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.view;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.webAppContextSetup;

import jakarta.servlet.DispatcherType;
import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletResponse;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.web.context.WebApplicationContext;

import edu.hawaii.its.groupings.controller.WithMockUhAdmin;
import edu.hawaii.its.groupings.controller.WithMockUhUser;

@ActiveProfiles("localTest")
@SpringBootTest(classes = { SpringBootWebApplication.class })
public class SecurityConfigTest {

    private static final String CONTEXT_PATH = "/uhgroupings";
    private static final String ERROR_MESSAGE = "Internal diagnostic message";
    private static final String FAILED_PATH = CONTEXT_PATH + "/failed-request";

    @Autowired
    private SecurityConfig securityConfig;

    @Autowired
    private WebApplicationContext context;

    @Value("${url.base}")
    private String appUrlBase;

    @Value("${cas.login.url}")
    private String casLoginUrl;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    public void construction() {
        assertNotNull(securityConfig);
        assertNotNull(securityConfig.singleLogoutFilter());
        assertNotNull(securityConfig.logoutFilter());
    }

    @Test
    void anonymousRequests() throws Exception {
        assertBlockedErrorPagesAndSharedAssets();
        errorDispatch(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, FAILED_PATH)
                .andExpect(content().string(not(containsString(ERROR_MESSAGE))))
                .andExpect(content().string(not(containsString(FAILED_PATH))));
        mockMvc.perform(request("/admin"))
                .andExpect(status().isFound())
                .andExpect(redirectedUrlPattern(casLoginUrl + "**"));
    }

    @Test
    @WithMockUhUser
    void nonAdminRequests() throws Exception {
        assertBlockedErrorPagesAndSharedAssets();
        errorDispatch(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, FAILED_PATH)
                .andExpect(content().string(not(containsString(ERROR_MESSAGE))))
                .andExpect(content().string(not(containsString(FAILED_PATH))));
        mockMvc.perform(request("/admin"))
                .andExpect(status().isForbidden());
        errorDispatch(HttpServletResponse.SC_FORBIDDEN, CONTEXT_PATH + "/admin")
                .andExpect(content().string(not(containsString(ERROR_MESSAGE))));
    }

    @Test
    @WithMockUhAdmin
    void adminRequests() throws Exception {
        assertBlockedErrorPagesAndSharedAssets();
        errorDispatch(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, FAILED_PATH)
                .andExpect(content().string(containsString(ERROR_MESSAGE)))
                .andExpect(content().string(containsString(FAILED_PATH)));
        mockMvc.perform(request("/admin"))
                .andExpect(status().isOk())
                .andExpect(view().name("admin"));
    }

    @Test
    void unexpectedCasFailureUsesUnauthorizedErrorFlow() throws Exception {
        MockHttpServletResponse response = new MockHttpServletResponse();
        securityConfig.authenticationFailureHandler().onAuthenticationFailure(
                new MockHttpServletRequest(), response, new BadCredentialsException(ERROR_MESSAGE));

        assertEquals(HttpServletResponse.SC_UNAUTHORIZED, response.getStatus());
        errorDispatch(HttpServletResponse.SC_UNAUTHORIZED, CONTEXT_PATH + "/login/cas")
                .andExpect(content().string(not(containsString(ERROR_MESSAGE))));
    }

    @Test
    void unknownCasUserGetsLogoutHelpWithoutDiagnostics() throws Exception {
        MockHttpSession session = new MockHttpSession();
        MockHttpServletRequest loginRequest = new MockHttpServletRequest();
        loginRequest.setSession(session);
        MockHttpServletResponse response = new MockHttpServletResponse();
        securityConfig.authenticationFailureHandler().onAuthenticationFailure(
                loginRequest, response, new UsernameNotFoundException(ERROR_MESSAGE));

        assertEquals(appUrlBase + "/uhuuid-error", response.getRedirectedUrl());
        mockMvc.perform(request("/uhuuid-error").session(session))
                .andExpect(status().isOk())
                .andExpect(view().name("uhuuid-error"))
                .andExpect(content().string(containsString("personal UH")))
                .andExpect(content().string(not(containsString(ERROR_MESSAGE))));
    }

    private void assertBlockedErrorPagesAndSharedAssets() throws Exception {
        for (String path : new String[] { "/error", "/denied" }) {
            mockMvc.perform(request(path))
                    .andExpect(status().isNotFound())
                    .andExpect(content().string(""));
            mockMvc.perform(post(CONTEXT_PATH + path).contextPath(CONTEXT_PATH))
                    .andExpect(status().isNotFound())
                    .andExpect(content().string(""));
        }
        mockMvc.perform(request("/404"))
                .andExpect(status().isFound())
                .andExpect(redirectedUrl(CONTEXT_PATH + "/"));
        mockMvc.perform(request("/images/uh-groupings-logo.png"))
                .andExpect(status().isOk());
        mockMvc.perform(request("/javascript/mainApp/app.js"))
                .andExpect(status().isOk());
    }

    private ResultActions errorDispatch(int statusCode, String originalPath) throws Exception {
        return mockMvc.perform(request("/error")
                        .with(request -> {
                            request.setDispatcherType(DispatcherType.ERROR);
                            return request;
                        })
                        .requestAttr(RequestDispatcher.ERROR_STATUS_CODE, statusCode)
                        .requestAttr(RequestDispatcher.ERROR_MESSAGE, ERROR_MESSAGE)
                        .requestAttr(RequestDispatcher.ERROR_REQUEST_URI, originalPath))
                .andExpect(view().name("error"))
                .andExpect(model().attribute("status", statusCode))
                .andExpect(content().string(containsString("The request could not be completed.")));
    }

    private MockHttpServletRequestBuilder request(String path) {
        return get(CONTEXT_PATH + path).contextPath(CONTEXT_PATH);
    }
}
