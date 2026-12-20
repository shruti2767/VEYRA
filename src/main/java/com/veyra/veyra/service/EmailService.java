
package com.veyra.veyra.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class EmailService {

    @Value("${RESEND_API_KEY}")
    private String resendApiKey;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    private void sendEmail(String recipientEmail, String subject, String body) {

        try {
            String json = """
                    {
                      "from": "VEYRA <onboarding@resend.dev>",
                      "to": ["%s"],
                      "subject": "%s",
                      "text": "%s"
                    }
                    """.formatted(
                    escapeJson(recipientEmail),
                    escapeJson(subject),
                    escapeJson(body)
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.resend.com/emails"))
                    .header("Authorization", "Bearer " + resendApiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException(
                        "Resend failed: " + response.body()
                );
            }

        } catch (Exception e) {
            throw new RuntimeException("Failed to send VEYRA email", e);
        }
    }

    private String escapeJson(String value) {
        return value.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }

    public void sendOtpEmail(String recipientEmail, String otp) {

        String body =
                "Hello,\n\n" +
                        "Welcome to VEYRA!\n\n" +
                        "Your email verification OTP is: " + otp + "\n\n" +
                        "This OTP is valid for 5 minutes.\n\n" +
                        "Do not share this OTP with anyone.\n\n" +
                        "Regards,\nVEYRA Team";

        sendEmail(recipientEmail,
                "VEYRA - Email Verification OTP", body);
    }

    public void sendPasswordResetOtp(String recipientEmail, String otp) {

        String body =
                "Hello,\n\n" +
                        "You requested to reset your VEYRA password.\n\n" +
                        "Your password reset OTP is: " + otp + "\n\n" +
                        "This OTP is valid for 5 minutes.\n\n" +
                        "If you did not request this, please ignore this email.\n\n" +
                        "Regards,\nVEYRA Team";

        sendEmail(recipientEmail,
                "VEYRA - Password Reset OTP", body);
    }
}
