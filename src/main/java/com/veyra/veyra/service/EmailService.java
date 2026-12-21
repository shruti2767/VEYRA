package com.veyra.veyra.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class EmailService {

    @Value("${GOOGLE_SCRIPT_URL}")
    private String googleScriptUrl;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    private void sendEmail(String recipientEmail, String otp) {
        try {
            String json = """
                    {
                      "email": "%s",
                      "otp": "%s"
                    }
                    """.formatted(
                    escapeJson(recipientEmail),
                    escapeJson(otp)
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(googleScriptUrl))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            // Google Apps Script may redirect after processing the POST.
            if (response.statusCode() == 302 ||
                    response.statusCode() == 303) {

                String redirectUrl = response.headers()
                        .firstValue("Location")
                        .orElseThrow(() ->
                                new RuntimeException("Redirect URL missing"));

                HttpRequest redirectRequest = HttpRequest.newBuilder()
                        .uri(URI.create(redirectUrl))
                        .GET()
                        .build();

                response = httpClient.send(
                        redirectRequest,
                        HttpResponse.BodyHandlers.ofString()
                );
            }

            if (response.statusCode() < 200 ||
                    response.statusCode() >= 300 ||
                    !response.body().contains("\"success\":true")) {
                throw new RuntimeException(
                        "Google email service failed: " + response.body());
            }

        } catch (Exception e) {
            throw new RuntimeException("Failed to send VEYRA OTP", e);
        }
    }

    private String escapeJson(String value) {
        return value.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }

    public void sendOtpEmail(String recipientEmail, String otp) {
        sendEmail(recipientEmail, otp);
    }

    public void sendPasswordResetOtp(String recipientEmail, String otp) {
        sendEmail(recipientEmail, otp);
    }
}