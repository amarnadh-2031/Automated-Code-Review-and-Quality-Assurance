package com.codepulse.service;

import com.codepulse.config.JwtTokenProvider;
import com.codepulse.dto.AuthResponse;
import com.codepulse.dto.LoginRequest;
import com.codepulse.dto.RegisterRequest;
import com.codepulse.entity.User;
import com.codepulse.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private AuditService auditService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email address is already in use!");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null ? request.getRole() : User.Role.DEVELOPER);

        User savedUser = userRepository.save(user);
        auditService.log(savedUser, "USER_REGISTERED", "Registered new account: " + savedUser.getEmail(), null);
        String token = tokenProvider.generateToken(savedUser.getEmail(), savedUser.getRole().name(), savedUser.getId());

        return new AuthResponse(token, savedUser.getId(), savedUser.getName(), savedUser.getEmail(), savedUser.getRole());
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password. Please check your credentials."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password. Please check your credentials.");
        }

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId());
        auditService.log(user, "USER_LOGIN", "Successfully logged in: " + user.getEmail(), null);

        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}
