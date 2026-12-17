package edu.hawaii.its.groupings.access;

import java.util.LinkedHashMap;
import java.util.Map;

import jakarta.servlet.http.HttpServletResponse;

import org.apache.commons.logging.Log;
import org.apache.commons.logging.LogFactory;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

public class DelegatingAuthenticationFailureHandler
        extends org.springframework.security.web.authentication.DelegatingAuthenticationFailureHandler {

    private static final Log logger = LogFactory.getLog(DelegatingAuthenticationFailureHandler.class);

    public DelegatingAuthenticationFailureHandler(String appUrlBase) {
        super(new LinkedHashMap<>(Map.of(
                        UsernameNotFoundException.class, new AuthenticationFailureHandler(appUrlBase + "/uhuuid-error"))),
                (request, response, exception) -> {
                    logger.warn("onAuthenticationFailure; exception: ", exception);
                    response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
                });
    }
}
