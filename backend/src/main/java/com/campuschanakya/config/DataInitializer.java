package com.campuschanakya.config;

import com.campuschanakya.model.*;
import com.campuschanakya.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * ============================================================================
 * DATA INITIALIZER (SPRING BOOT COMMANDLINE RUNNER)
 * ============================================================================
 * Pre-provisions verified demo accounts for academic viva and platform testing.
 * Seeds Student, Alumni, Recruiter, and Admin roles along with sample placement
 * vacancies and industry mentor projects.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final JobRepository jobRepository;
    private final ProjectRepository projectRepository;
    private final com.campuschanakya.repository.MentorshipSlotRepository mentorshipSlotRepository;
    private final com.campuschanakya.repository.ProjectSubmissionRepository projectSubmissionRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.findByEmail("student@campus.edu").isEmpty()) {
            log.info("Provisioning foundational academic viva demo accounts...");
            String defaultPassword = passwordEncoder.encode("password123");

            // 1. Student User
            User student = User.builder()
                    .fullName("Aarav Sharma")
                    .email("student@campus.edu")
                    .passwordHash(defaultPassword)
                    .role(Role.STUDENT)
                    .build();
            User savedStudent = userRepository.save(student);

            StudentProfile profile = StudentProfile.builder()
                    .user(savedStudent)
                    .cgpa(8.8)
                    .branch("Computer Science & Engineering")
                    .verifiedSkills(new ArrayList<>())
                    .build();
            studentProfileRepository.save(profile);

            // 1b. Primary Student User (anjalimalik)
            User userOwner = User.builder()
                    .fullName("Anjali Malik")
                    .email("anjalimalik.7056408607.12@gmail.com")
                    .passwordHash(defaultPassword)
                    .role(Role.STUDENT)
                    .build();
            User savedOwner = userRepository.save(userOwner);

            StudentProfile ownerProfile = StudentProfile.builder()
                    .user(savedOwner)
                    .cgpa(9.1)
                    .branch("Computer Science & Engineering")
                    .verifiedSkills(new ArrayList<>())
                    .build();
            studentProfileRepository.save(ownerProfile);

            // 1c. Alias student@campuschanakya.edu
            User chanakyaStudent = User.builder()
                    .fullName("Campus Candidate")
                    .email("student@campuschanakya.edu")
                    .passwordHash(defaultPassword)
                    .role(Role.STUDENT)
                    .build();
            User savedChanakyaStudent = userRepository.save(chanakyaStudent);

            StudentProfile chanakyaProfile = StudentProfile.builder()
                    .user(savedChanakyaStudent)
                    .cgpa(8.5)
                    .branch("Computer Science & Engineering")
                    .verifiedSkills(new ArrayList<>())
                    .build();
            studentProfileRepository.save(chanakyaProfile);

            // 2. Alumni Mentor User
            User alumni = User.builder()
                    .fullName("Priya Patel")
                    .email("alumni@campus.edu")
                    .passwordHash(defaultPassword)
                    .role(Role.ALUMNI)
                    .build();
            User savedAlumni = userRepository.save(alumni);

            // 3. Corporate Recruiter User
            User recruiter = User.builder()
                    .fullName("Rohit Verma")
                    .email("recruiter@campus.edu")
                    .passwordHash(defaultPassword)
                    .role(Role.RECRUITER)
                    .build();
            User savedRecruiter = userRepository.save(recruiter);

            // 4. System Administrator User
            User admin = User.builder()
                    .fullName("System Administrator")
                    .email("admin@campus.edu")
                    .passwordHash(defaultPassword)
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin);

            // 5. Seed Placement Vacancy if empty
            if (jobRepository.count() == 0) {
                Job sampleJob = Job.builder()
                        .title("Associate Software Engineer - Java / Cloud")
                        .company("Acme Enterprise Tech")
                        .location("Bangalore (Hybrid)")
                        .salaryPackage("14 LPA - 18 LPA")
                        .minCgpa(7.5)
                        .description("Seeking graduate engineers strong in OOP, Spring Boot, and data structures to join our Core Platforms team.")
                        .requiredSkills(List.of("Java OOP (Encapsulation, Inheritance, Polymorphism)", "Spring Boot 3 & REST API Design"))
                        .recruiter(savedRecruiter)
                        .build();
                jobRepository.save(sampleJob);
            }

            // 6. Seed Micro & Macro Mentorship Projects if empty
            if (projectRepository.count() == 0) {
                Project microProject1 = Project.builder()
                        .title("Rate Limiter in Redis with Token Bucket Algorithm")
                        .description("Implement a high-throughput distributed rate limiter using Redis Lua scripts, token bucket dynamics, and Spring Boot filter interceptors.")
                        .targetSkill("Spring Boot Microservices")
                        .projectType(com.campuschanakya.model.ProjectType.MICRO)
                        .starterRepoUrl("https://github.com/campus-chanakya/redis-rate-limiter-starter")
                        .acceptanceCriteria("Support 10,000 RPS burst, atomic token decrement via Redis Lua, return 429 Too Many Requests with Retry-After header.")
                        .alumni(savedAlumni)
                        .build();

                Project microProject2 = Project.builder()
                        .title("SQL Indexing & Execution Plan Optimizer")
                        .description("Optimize slow analytical queries using composite B-Tree indexes, eliminating sequential table scans and N+1 query antipatterns in JPA.")
                        .targetSkill("Database Systems & SQL Normalization")
                        .projectType(com.campuschanakya.model.ProjectType.MICRO)
                        .starterRepoUrl("https://github.com/campus-chanakya/sql-optimization-starter")
                        .acceptanceCriteria("Reduce P99 query latency from 850ms to <12ms, provide EXPLAIN ANALYZE execution plan diff, eliminate table scans.")
                        .alumni(savedAlumni)
                        .build();

                Project macroProject1 = Project.builder()
                        .title("Distributed Order & Payment Saga Orchestrator")
                        .description("Enterprise-grade architecture mimicking microservices: orchestrate multi-step transactions across Orders, Inventory, and Payments with compensating transactions.")
                        .targetSkill("Java Core & OOP Invariants")
                        .projectType(com.campuschanakya.model.ProjectType.MACRO)
                        .starterRepoUrl("https://github.com/campus-chanakya/saga-orchestrator-macro")
                        .acceptanceCriteria("Strict state machine transitions, idempotent event handlers, rollback compensation on simulated payment gateway failure.")
                        .alumni(savedAlumni)
                        .build();

                Project macroProject2 = Project.builder()
                        .title("Distributed In-Memory Key-Value Store with LSM-Trees")
                        .description("Build a lightweight distributed key-value storage engine in Java with append-only write logs, memtables, and bloom filters.")
                        .targetSkill("System Concurrency Invariants")
                        .projectType(com.campuschanakya.model.ProjectType.MACRO)
                        .starterRepoUrl("https://github.com/campus-chanakya/kv-store-template")
                        .acceptanceCriteria("Concurrent skip list memtable, thread-safe SSTable flusher, 99.9% bloom filter membership check accuracy.")
                        .alumni(savedAlumni)
                        .build();

                projectRepository.save(microProject1);
                projectRepository.save(microProject2);
                projectRepository.save(macroProject1);
                Project savedMacro2 = projectRepository.save(macroProject2);

                // Seed sample PR submission for Alumni Review Sandbox
                if (projectSubmissionRepository.count() == 0) {
                    com.campuschanakya.model.ProjectSubmission sampleSubmission = com.campuschanakya.model.ProjectSubmission.builder()
                            .project(microProject1)
                            .student(savedStudent)
                            .githubPrUrl("https://github.com/aarav-sharma/redis-rate-limiter/pull/1")
                            .status(com.campuschanakya.model.SubmissionStatus.PENDING)
                            .studentNotes("Implemented Token Bucket algorithm in Lua script for atomic updates. Included JUnit tests with Testcontainers Redis.")
                            .build();
                    projectSubmissionRepository.save(sampleSubmission);
                }
            }

            // 7. Seed 1-on-1 Alumni Mentorship Slots if empty
            if (mentorshipSlotRepository.count() == 0) {
                java.time.LocalDateTime tomorrow = java.time.LocalDateTime.now().plusDays(1).withHour(18).withMinute(0).withSecond(0);
                java.time.LocalDateTime dayAfter = java.time.LocalDateTime.now().plusDays(2).withHour(19).withMinute(30).withSecond(0);

                mentorshipSlotRepository.save(com.campuschanakya.model.MentorshipSlot.builder()
                        .alumni(savedAlumni)
                        .targetSkill("Java Core & OOP Invariants")
                        .scheduledAt(tomorrow)
                        .meetingUrl("https://meet.google.com/cc-oop-mentor-01")
                        .notes("Deep dive into polymorphic design patterns, class invariants, and microservices readiness.")
                        .status(com.campuschanakya.model.MentorshipSlotStatus.OPEN)
                        .build());

                mentorshipSlotRepository.save(com.campuschanakya.model.MentorshipSlot.builder()
                        .alumni(savedAlumni)
                        .targetSkill("Spring Boot Microservices")
                        .scheduledAt(dayAfter)
                        .meetingUrl("https://meet.google.com/cc-spring-mentor-02")
                        .notes("Architecture code review of production rate limiters and transactional boundaries.")
                        .status(com.campuschanakya.model.MentorshipSlotStatus.OPEN)
                        .build());
            }

            log.info("CampusChanakya demo accounts, projects, and mentorship slots successfully provisioned (password: password123).");
        }
    }
}
