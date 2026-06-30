package com.fpt.ibom.security;

import java.io.IOException;

import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;


@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserDetailsService userDetailsService;

    public JwtAuthFilter(JwtTokenProvider jwtTokenProvider, UserDetailsService userDetailsService) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.userDetailsService = userDetailsService;
    }

    
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return request.getMethod().equals("OPTIONS")
                || uri.equals("/api/auth/login")
                || uri.equals("/api/auth/register")
                || uri.equals("/api/auth/forgot-password")
                || uri.equals("/api/auth/reset-password")
                || uri.equals("/api/auth/refresh-token")
                || uri.equals("/api/auth/send-verification-code");
    }


    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        
        System.out.println("---- JWT FILTER ----");
        System.out.println("URI: " + request.getRequestURI());
        System.out.println("Authorization Header: " + request.getHeader("Authorization"));
        
        //1. Get token from header
        String token = getTokenFromRequest(request);
        System.out.println("Extracted Token: " + token);
        //2. Validate token
        if (token != null && jwtTokenProvider.validateToken(token)) {
            
            // 3. Extract username
            String username = jwtTokenProvider.getUsernameFromToken(token);
            System.out.println("Username from token: " + username);
            //4. Load user from DB
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            //5. Create Authentication object
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                    );

            authentication.setDetails(
                    new WebAuthenticationDetailsSource().buildDetails(request)
            );

            //6. Set to SecurityContext
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        //7. Continue filter chain
        filterChain.doFilter(request, response);
    }

    //Extract Bearer token
    private String getTokenFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");

        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }

        return null;
    }
}