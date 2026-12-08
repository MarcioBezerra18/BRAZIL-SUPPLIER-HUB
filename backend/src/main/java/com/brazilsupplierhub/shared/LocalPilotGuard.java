package com.brazilsupplierhub.shared;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.Set;

/** Defense in depth: these unauthenticated pilot writes must only be used locally. */
@Component
public class LocalPilotGuard extends OncePerRequestFilter {
    private static final Set<String> ORIGINS = Set.of("http://127.0.0.1:5173", "http://localhost:5173", "http://127.0.0.1:8080", "http://localhost:8080");
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("Referrer-Policy", "same-origin");
        if (!"GET".equals(request.getMethod()) && !"HEAD".equals(request.getMethod())) {
            String origin = request.getHeader("Origin");
            if ((origin != null && !ORIGINS.contains(origin)) || request.getContentLengthLong() > 32768) {
                response.sendError(403); return;
            }
        }
        chain.doFilter(request, response);
    }
}
