package com.campuschanakya.config;

import com.campuschanakya.model.*;
import com.campuschanakya.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * ============================================================================
 * DATA INITIALIZER (SPRING BOOT COMMANDLINE RUNNER)
 * ============================================================================
 * Pre-provisions verified demo accounts and user accounts with exact roles:
 * - ranarainam@gmail.com -> Corporate Recruiter (Company)
 * - kavyauncut@gmail.com -> Academic Governance (Admin)
 * - kavyakhurana70@gmail.com -> Alumni Mentor (Alumni)
 * - kashishhrajput15@gmail.com -> Student Candidate (Student)
 * - anjalimalik.7056408607.12@gmail.com -> Student Candidate (Student)
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final JobRepository jobRepository;
    private final ProjectRepository projectRepository;
    private final MentorshipSlotRepository mentorshipSlotRepository;
    private final ProjectSubmissionRepository projectSubmissionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) {
        // 0. Sanitize database roles from any deprecated/unsupported experiment enums
        try {
            jdbcTemplate.execute("UPDATE users SET role = 'ADMIN' WHERE role NOT IN ('STUDENT', 'ALUMNI', 'RECRUITER', 'ADMIN')");
        } catch (Exception ex) {
            log.debug("Database role sanitize check: {}", ex.getMessage());
        }

        log.info("Synchronizing and provisioning the 5 core user accounts and platform demo accounts...");

        // ====================================================================
        // THE 5 CORE USER ACCOUNTS (EXACT ROLES AS SPECIFIED BY USER)
        // ====================================================================
        
        // 1. Company / Corporate Recruiter: ranarainam@gmail.com
        User savedRecruiter = seedUser("Rainam Rana", "ranarainam@gmail.com", "password123", Role.RECRUITER, null, null);

        // 2. Academic Admin / Governance: kavyauncut@gmail.com
        User savedAdmin = seedUser("Kavya Admin", "kavyauncut@gmail.com", "password123", Role.ADMIN, null, null);

        // 3. Alumni Mentor: kavyakhurana70@gmail.com
        User savedAlumni = seedUser("Kavya Khurana", "kavyakhurana70@gmail.com", "password123", Role.ALUMNI, null, null);

        // 4. Student Candidate: kashishhrajput15@gmail.com
        User savedStudentKashish = seedUser("Kashish Rajput", "kashishhrajput15@gmail.com", "password123", Role.STUDENT, 9.0, "Computer Science & Engineering");

        // 5. Student Candidate: anjalimalik.7056408607.12@gmail.com
        User savedStudentAnjali = seedUser("Anjali Malik", "anjalimalik.7056408607.12@gmail.com", "password123", Role.STUDENT, 9.1, "Computer Science & Engineering");

        // ====================================================================
        // STANDARD DEMO PERSONA ACCOUNTS FOR VIVA & QUICK SIGN-IN
        // ====================================================================
        User savedStudentDemo = seedUser("Aarav Sharma", "student@campus.edu", "password123", Role.STUDENT, 8.8, "Computer Science & Engineering");
        seedUser("Campus Candidate", "student@campuschanakya.edu", "password123", Role.STUDENT, 8.5, "Computer Science & Engineering");
        seedUser("Priya Patel", "alumni@campus.edu", "password123", Role.ALUMNI, null, null);
        seedUser("Priya Patel", "alumni@campuschanakya.edu", "password123", Role.ALUMNI, null, null);
        seedUser("Rohit Verma", "recruiter@campus.edu", "password123", Role.RECRUITER, null, null);
        seedUser("Rohit Verma", "recruiter@campuschanakya.edu", "password123", Role.RECRUITER, null, null);
        seedUser("System Administrator", "admin@campus.edu", "password123", Role.ADMIN, null, null);
        seedUser("System Administrator", "admin@campuschanakya.edu", "password123", Role.ADMIN, null, null);

        // 5. Seed Placement Vacancy if empty (linked to company recruiter)
        if (jobRepository.count() == 0) {
            Job sampleJob = Job.builder()
                    .title("Associate Software Engineer - Java / Cloud")
                    .company("Rainam Enterprise Tech")
                    .location("Bangalore (Hybrid)")
                    .salaryPackage("14 LPA - 18 LPA")
                    .minCgpa(7.5)
                    .description("Seeking graduate engineers strong in OOP, Spring Boot, and data structures to join our Core Platforms team.")
                    .requiredSkills(List.of("Java OOP (Encapsulation, Inheritance, Polymorphism)", "Spring Boot 3 & REST API Design"))
                    .recruiter(savedRecruiter)
                    .build();
            jobRepository.save(sampleJob);
        }

        // 6. Seed Micro & Macro Mentorship Projects if empty (linked to alumni mentor)
        if (projectRepository.count() == 0) {
            Project microProject1 = Project.builder()
                    .title("Rate Limiter in Redis with Token Bucket Algorithm")
                    .description("Implement a high-throughput distributed rate limiter using Redis Lua scripts, token bucket dynamics, and Spring Boot filter interceptors.")
                    .targetSkill("Spring Boot Microservices")
                    .projectType(ProjectType.MICRO)
                    .starterRepoUrl("https://github.com/campus-chanakya/redis-rate-limiter-starter")
                    .acceptanceCriteria("Support 10,000 RPS burst, atomic token decrement via Redis Lua, return 429 Too Many Requests with Retry-After header.")
                    .alumni(savedAlumni)
                    .build();

            Project microProject2 = Project.builder()
                    .title("SQL Indexing & Execution Plan Optimizer")
                    .description("Optimize slow analytical queries using composite B-Tree indexes, eliminating sequential table scans and N+1 query antipatterns in JPA.")
                    .targetSkill("Database Systems & SQL Normalization")
                    .projectType(ProjectType.MICRO)
                    .starterRepoUrl("https://github.com/campus-chanakya/sql-optimization-starter")
                    .acceptanceCriteria("Reduce P99 query latency from 850ms to <12ms, provide EXPLAIN ANALYZE execution plan diff, eliminate table scans.")
                    .alumni(savedAlumni)
                    .build();

            Project macroProject1 = Project.builder()
                    .title("Distributed Order & Payment Saga Orchestrator")
                    .description("Enterprise-grade architecture mimicking microservices: orchestrate multi-step transactions across Orders, Inventory, and Payments with compensating transactions.")
                    .targetSkill("Java Core & OOP Invariants")
                    .projectType(ProjectType.MACRO)
                    .starterRepoUrl("https://github.com/campus-chanakya/saga-orchestrator-macro")
                    .acceptanceCriteria("Strict state machine transitions, idempotent event handlers, rollback compensation on simulated payment gateway failure.")
                    .alumni(savedAlumni)
                    .build();

            Project macroProject2 = Project.builder()
                    .title("Distributed In-Memory Key-Value Store with LSM-Trees")
                    .description("Build a lightweight distributed key-value storage engine in Java with append-only write logs, memtables, and bloom filters.")
                    .targetSkill("System Concurrency Invariants")
                    .projectType(ProjectType.MACRO)
                    .starterRepoUrl("https://github.com/campus-chanakya/kv-store-template")
                    .acceptanceCriteria("Concurrent skip list memtable, thread-safe SSTable flusher, 99.9% bloom filter membership check accuracy.")
                    .alumni(savedAlumni)
                    .build();

            projectRepository.save(microProject1);
            projectRepository.save(microProject2);
            projectRepository.save(macroProject1);
            projectRepository.save(macroProject2);

            // Seed sample PR submission for Alumni Review Sandbox
            if (projectSubmissionRepository.count() == 0) {
                ProjectSubmission sampleSubmission = ProjectSubmission.builder()
                        .project(microProject1)
                        .student(savedStudentAnjali)
                        .githubPrUrl("https://github.com/anjali-malik/redis-rate-limiter/pull/1")
                        .status(SubmissionStatus.PENDING)
                        .studentNotes("Implemented Token Bucket algorithm in Lua script for atomic updates. Included JUnit tests with Testcontainers Redis.")
                        .build();
                projectSubmissionRepository.save(sampleSubmission);
            }
        }

        // 7. Seed 1-on-1 Alumni Mentorship Slots if empty
        if (mentorshipSlotRepository.count() == 0) {
            java.time.LocalDateTime tomorrow = java.time.LocalDateTime.now().plusDays(1).withHour(18).withMinute(0).withSecond(0);
            java.time.LocalDateTime dayAfter = java.time.LocalDateTime.now().plusDays(2).withHour(19).withMinute(30).withSecond(0);

            mentorshipSlotRepository.save(MentorshipSlot.builder()
                    .alumni(savedAlumni)
                    .targetSkill("Java Core & OOP Invariants")
                    .scheduledAt(tomorrow)
                    .meetingUrl("https://meet.google.com/cc-oop-mentor-01")
                    .notes("Deep dive into polymorphic design patterns, class invariants, and microservices readiness.")
                    .status(MentorshipSlotStatus.OPEN)
                    .build());

            mentorshipSlotRepository.save(MentorshipSlot.builder()
                    .alumni(savedAlumni)
                    .targetSkill("Spring Boot Microservices")
                    .scheduledAt(dayAfter)
                    .meetingUrl("https://meet.google.com/cc-spring-mentor-02")
                    .notes("Architecture code review of production rate limiters and transactional boundaries.")
                    .status(MentorshipSlotStatus.OPEN)
                    .build());
        }

        log.info("All 5 core user accounts, demo personas, projects, and mentorship slots successfully synced!");
    }

    private User seedUser(String fullName, String email, String password, Role role, Double cgpa, String branch) {
        String normalizedEmail = email.toLowerCase().trim();
        String encodedPassword = passwordEncoder.encode(password);

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);
        if (user == null) {
            user = User.builder()
                    .fullName(fullName)
                    .email(normalizedEmail)
                    .passwordHash(encodedPassword)
                    .role(role)
                    .build();
            user = userRepository.save(user);
        } else {
            // Update name, password & role to guarantee credentials and roles are accurate in DB
            user.setFullName(fullName);
            user.setPasswordHash(encodedPassword);
            user.setRole(role);
            user = userRepository.save(user);
        }

        if (role == Role.STUDENT && studentProfileRepository.findByUser(user).isEmpty()) {
            StudentProfile profile = StudentProfile.builder()
                    .user(user)
                    .cgpa(cgpa != null ? cgpa : 8.5)
                    .branch(branch != null ? branch : "Computer Science & Engineering")
                    .verifiedSkills(new ArrayList<>())
                    .build();
            studentProfileRepository.save(profile);
        }

        return user;
    }
}
