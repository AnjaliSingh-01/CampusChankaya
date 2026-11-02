package com.campuschanakya.controller;

import com.campuschanakya.dto.AlumniMentorDto;
import com.campuschanakya.dto.BookSessionRequest;
import com.campuschanakya.model.User;
import com.campuschanakya.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/mentorship")
@RequiredArgsConstructor
public class MentorshipController {

    private final UserRepository userRepository;

    // In-memory booked sessions
    private final List<Map<String, Object>> bookedSessions = Collections.synchronizedList(new ArrayList<>());

    private User resolveUser(User authenticated) {
        if (authenticated != null) {
            return authenticated;
        }
        return userRepository.findByEmail("student@campus.edu")
                .or(() -> userRepository.findAll().stream().findFirst())
                .orElseThrow(() -> new IllegalStateException("No active student user found"));
    }

    @GetMapping("/mentors")
    public ResponseEntity<List<AlumniMentorDto>> getMentors() {
        List<AlumniMentorDto> mentors = List.of(
                AlumniMentorDto.builder()
                        .id(1L)
                        .fullName("Priya Patel")
                        .currentCompany("Google Cloud")
                        .roleTitle("Staff Software Engineer (L6)")
                        .branch("Computer Science & Engineering")
                        .graduationYear(2021)
                        .rating(4.95)
                        .sessionsCompleted(142)
                        .bio("Leading distributed database scalability at Google Cloud. Specialized in system design, Java concurrency, and behavioral interviews.")
                        .expertiseTags(List.of("System Design", "Distributed Systems", "Java Concurrency", "Google Interview Prep"))
                        .availableSlots(List.of("Tomorrow, 5:30 PM IST", "Wednesday, 7:00 PM IST", "Saturday, 11:00 AM IST"))
                        .build(),
                AlumniMentorDto.builder()
                        .id(2L)
                        .fullName("Rohan Deshmukh")
                        .currentCompany("Microsoft IDC")
                        .roleTitle("Senior Software Development Engineer (SDE-2)")
                        .branch("Information Technology")
                        .graduationYear(2022)
                        .rating(4.91)
                        .sessionsCompleted(98)
                        .bio("Core engineer on Microsoft Azure fabric. Passioned about helping pre-final and final year candidates crack top placement drives.")
                        .expertiseTags(List.of("Microservices", "Spring Boot", "Cloud Architecture", "Azure Fabric"))
                        .availableSlots(List.of("Today, 8:00 PM IST", "Thursday, 6:00 PM IST", "Sunday, 4:00 PM IST"))
                        .build(),
                AlumniMentorDto.builder()
                        .id(3L)
                        .fullName("Sneha Reddy")
                        .currentCompany("Amazon AWS")
                        .roleTitle("Solutions Architect (Specialist)")
                        .branch("Computer Science & Engineering")
                        .graduationYear(2020)
                        .rating(4.98)
                        .sessionsCompleted(215)
                        .bio("Ex-CampusChanakya alumnus. AWS Certified Solutions Architect Professional. Focus on low-level design (LLD) and high-level design (HLD).")
                        .expertiseTags(List.of("LLD & OOP Invariants", "HLD Scalability", "AWS Cloud", "ATS Resume Review"))
                        .availableSlots(List.of("Tomorrow, 7:00 PM IST", "Friday, 8:30 PM IST", "Saturday, 2:00 PM IST"))
                        .build(),
                AlumniMentorDto.builder()
                        .id(4L)
                        .fullName("Ananya Verma")
                        .currentCompany("Razorpay")
                        .roleTitle("Lead Backend Engineer")
                        .branch("Electronics & Communication")
                        .graduationYear(2022)
                        .rating(4.88)
                        .sessionsCompleted(84)
                        .bio("Fintech payment orchestration systems architect. Helping students bridge theoretical DSA into production engineering excellence.")
                        .expertiseTags(List.of("High Throughput APIs", "Redis & Kafka", "Fintech Architecture", "Mock Viva"))
                        .availableSlots(List.of("Wednesday, 8:00 PM IST", "Friday, 6:00 PM IST", "Sunday, 11:30 AM IST"))
                        .build()
        );
        return ResponseEntity.ok(mentors);
    }

    @PostMapping("/book-session")
    public ResponseEntity<Map<String, Object>> bookSession(
            @AuthenticationPrincipal User user,
            @RequestBody BookSessionRequest request
    ) {
        User student = resolveUser(user);
        String bookingId = "SES-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Map<String, Object> session = new HashMap<>();
        session.put("bookingId", bookingId);
        session.put("studentId", student.getId());
        session.put("studentName", student.getFullName());
        session.put("mentorId", request.getMentorId());
        session.put("slot", request.getSlot() != null ? request.getSlot() : "Tomorrow, 6:00 PM IST");
        session.put("topic", request.getSessionTopic() != null ? request.getSessionTopic() : "1-on-1 Mock Technical Viva & Career Trajectory");
        session.put("notes", request.getNotes() != null ? request.getNotes() : "Eager to discuss system invariants and placement strategies.");
        session.put("status", "CONFIRMED");
        session.put("meetLink", "https://meet.google.com/cc-" + UUID.randomUUID().toString().substring(0, 6));
        session.put("bookedAt", new Date().toString());

        bookedSessions.add(0, session);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Mentorship session successfully confirmed with your alumni mentor!",
                "session", session
        ));
    }

    @GetMapping("/my-sessions")
    public ResponseEntity<List<Map<String, Object>>> getMySessions(@AuthenticationPrincipal User user) {
        User student = resolveUser(user);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> s : bookedSessions) {
            if (Objects.equals(s.get("studentId"), student.getId())) {
                result.add(s);
            }
        }

        // Add a default upcoming session if empty
        if (result.isEmpty()) {
            result.add(Map.of(
                    "bookingId", "SES-INIT-9482",
                    "studentId", student.getId(),
                    "mentorName", "Priya Patel",
                    "mentorCompany", "Google Cloud",
                    "mentorRole", "Staff Software Engineer (L6)",
                    "slot", "Tomorrow, 6:00 PM IST",
                    "topic", "Placement System Design & Invariant Code Review",
                    "status", "CONFIRMED",
                    "meetLink", "https://meet.google.com/cc-placement-review"
            ));
        }

        return ResponseEntity.ok(result);
    }
}
