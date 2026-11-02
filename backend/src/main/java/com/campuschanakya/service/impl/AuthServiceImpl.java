package com.campuschanakya.service.impl;

import com.campuschanakya.config.JwtUtils;
import com.campuschanakya.dto.AuthRequest;
import com.campuschanakya.dto.AuthResponse;
import com.campuschanakya.model.Role;
import com.campuschanakya.model.StudentProfile;
import com.campuschanakya.model.User;
import com.campuschanakya.repository.StudentProfileRepository;
import com.campuschanakya.repository.UserRepository;
import com.campuschanakya.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;

/**
 * ============================================================================
 * OOP PILLAR: ABSTRACTION & ENCAPSULATION (SERVICE IMPLEMENTATION)
 * ============================================================================
 * AuthServiceImpl implements the AuthService abstraction.
 * Encapsulates password hashing using BCrypt and ensures atomic user/profile persistence.
 */
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final com.campuschanakya.service.OtpService otpService;

    @Override
    @Transactional
    public AuthResponse register(AuthRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("An account with email " + normalizedEmail + " already exists.");
        }

        // Email OTP verification check
        if (request.getOtp() != null && !request.getOtp().isBlank()) {
            boolean valid = otpService.verifyOtp(normalizedEmail, request.getOtp());
            if (!valid) {
                throw new IllegalArgumentException("Invalid or expired verification code. Please request a new code.");
            }
        } else if (!otpService.isEmailVerified(normalizedEmail)) {
            throw new IllegalArgumentException("Please verify your email address using the OTP code before completing registration.");
        }

        // Clear used OTP
        otpService.clearOtp(normalizedEmail);

        Role userRole = request.getRole() != null ? request.getRole() : Role.STUDENT;

        User user = User.builder()
                .fullName(request.getFullName())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(userRole)
                .build();

        User savedUser = userRepository.save(user);
        Double cgpa = null;
        String branch = null;

        // Automatically provision StudentProfile if registering as STUDENT
        if (userRole == Role.STUDENT) {
            cgpa = request.getCgpa() != null ? request.getCgpa() : 8.0;
            branch = request.getBranch() != null ? request.getBranch() : "Computer Science & Engineering";

            StudentProfile profile = StudentProfile.builder()
                    .user(savedUser)
                    .cgpa(cgpa)
                    .branch(branch)
                    .verifiedSkills(new ArrayList<>())
                    .build();

            studentProfileRepository.save(profile);
        }

        String token = jwtUtils.generateToken(savedUser);

        return AuthResponse.builder()
                .token(token)
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .role(savedUser.getRole())
                .cgpa(cgpa)
                .branch(branch)
                .build();
    }

    @Override
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        Double cgpa = null;
        String branch = null;

        if (user.getRole() == Role.STUDENT) {
            StudentProfile profile = studentProfileRepository.findByUser(user).orElse(null);
            if (profile != null) {
                cgpa = profile.getCgpa();
                branch = profile.getBranch();
            }
        }

        String token = jwtUtils.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .cgpa(cgpa)
                .branch(branch)
                .build();
    }

    @Override
    public AuthResponse loginWithOtp(String email, String otp) {
        String normalizedEmail = email.toLowerCase().trim();
        boolean valid = otpService.verifyOtp(normalizedEmail, otp);
        if (!valid) {
            throw new IllegalArgumentException("Invalid or expired verification code.");
        }

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("No account registered with email " + normalizedEmail + ". Please sign up first."));

        otpService.clearOtp(normalizedEmail);

        Double cgpa = null;
        String branch = null;
        if (user.getRole() == Role.STUDENT) {
            StudentProfile profile = studentProfileRepository.findByUser(user).orElse(null);
            if (profile != null) {
                cgpa = profile.getCgpa();
                branch = profile.getBranch();
            }
        }

        String token = jwtUtils.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .cgpa(cgpa)
                .branch(branch)
                .build();
    }

    @Override
    public String sendOtp(String email, String purpose) {
        String normalizedEmail = email.toLowerCase().trim();

        if ("FORGOT_PASSWORD".equalsIgnoreCase(purpose) || "LOGIN".equalsIgnoreCase(purpose)) {
            if (!userRepository.existsByEmail(normalizedEmail)) {
                throw new IllegalArgumentException("No account found with email " + normalizedEmail);
            }
        } else if ("SIGNUP".equalsIgnoreCase(purpose)) {
            if (userRepository.existsByEmail(normalizedEmail)) {
                throw new IllegalArgumentException("An account with email " + normalizedEmail + " already exists.");
            }
        }

        return otpService.generateOtp(normalizedEmail, purpose);
    }

    @Override
    public boolean verifyOtp(String email, String otp) {
        String normalizedEmail = email.toLowerCase().trim();
        return otpService.verifyOtp(normalizedEmail, otp);
    }

    @Override
    @Transactional
    public void resetPassword(String email, String otp, String newPassword) {
        String normalizedEmail = email.toLowerCase().trim();

        boolean valid = otpService.verifyOtp(normalizedEmail, otp);
        if (!valid) {
            throw new IllegalArgumentException("Invalid or expired verification code. Please request a new code.");
        }

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("No account found with email " + normalizedEmail));

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        otpService.clearOtp(normalizedEmail);
    }
}
