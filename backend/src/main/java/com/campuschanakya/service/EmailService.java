package com.campuschanakya.service;

/**
 * ============================================================================
 * EMAIL SERVICE CONTRACT (ABSTRACTION)
 * ============================================================================
 * Decouples business logic from low-level SMTP and MIME email transmission mechanics.
 */
public interface EmailService {

    /**
     * Sends an HTML-formatted OTP verification email.
     *
     * @param toEmail The destination email address
     * @param otpCode The 6-digit numeric verification code
     * @param purpose Context of verification: 'SIGNUP', 'LOGIN', or 'FORGOT_PASSWORD'
     */
    void sendOtpEmail(String toEmail, String otpCode, String purpose);

    /**
     * Sends an HTML-formatted system test verification email.
     *
     * @param toEmail Destination email address
     * @return true if transmitted successfully via SMTP, false otherwise
     */
    boolean sendTestEmail(String toEmail);

    /**
     * Sends an HTML-formatted institutional notification email.
     */
    void sendNotificationEmail(String toEmail, String subject, String title, String messageContent);
}
