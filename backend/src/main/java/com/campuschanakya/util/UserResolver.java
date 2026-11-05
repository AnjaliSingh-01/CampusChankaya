package com.campuschanakya.util;

import com.campuschanakya.model.Role;
import com.campuschanakya.model.User;
import com.campuschanakya.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * ============================================================================
 * PRINCIPAL AND CONTROLLER USER RESOLVER
 * ============================================================================
 * Resiliently resolves the current actor to the authenticated principal,
 * or safely falls back to the authentic platform accounts without relying on
 * mock campus.edu records.
 */
@Component
@RequiredArgsConstructor
public class UserResolver {

    private final UserRepository userRepository;

    public User resolveStudent(User authenticated) {
        if (authenticated != null) {
            return authenticated;
        }
        return userRepository.findByEmailIgnoreCase("anjalimalik.7056408607.12@gmail.com")
                .or(() -> userRepository.findByEmailIgnoreCase("kashishhrajput15@gmail.com"))
                .or(() -> userRepository.findByRole(Role.STUDENT).stream().findFirst())
                .or(() -> userRepository.findAll().stream().findFirst())
                .orElseThrow(() -> new IllegalStateException("No active student user found in database"));
    }

    public User resolveAlumni(User authenticated) {
        if (authenticated != null) {
            return authenticated;
        }
        return userRepository.findByEmailIgnoreCase("kavyakhurana70@gmail.com")
                .or(() -> userRepository.findByRole(Role.ALUMNI).stream().findFirst())
                .or(() -> userRepository.findAll().stream().findFirst())
                .orElseThrow(() -> new IllegalStateException("No active alumni mentor found in database"));
    }

    public User resolveRecruiter(User authenticated) {
        if (authenticated != null) {
            return authenticated;
        }
        return userRepository.findByEmailIgnoreCase("ranarainam@gmail.com")
                .or(() -> userRepository.findByRole(Role.RECRUITER).stream().findFirst())
                .or(() -> userRepository.findAll().stream().findFirst())
                .orElseThrow(() -> new IllegalStateException("No active recruiter found in database"));
    }

    public User resolveAdmin(User authenticated) {
        if (authenticated != null) {
            return authenticated;
        }
        return userRepository.findByEmailIgnoreCase("kavyauncut@gmail.com")
                .or(() -> userRepository.findByRole(Role.SUPER_ADMIN).stream().findFirst())
                .or(() -> userRepository.findByRole(Role.ADMIN).stream().findFirst())
                .or(() -> userRepository.findAll().stream().findFirst())
                .orElseThrow(() -> new IllegalStateException("No active administrator found in database"));
    }
}

