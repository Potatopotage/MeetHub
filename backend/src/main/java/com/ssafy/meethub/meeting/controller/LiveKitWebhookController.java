package com.ssafy.meethub.meeting.controller;

import com.ssafy.meethub.meeting.service.LiveKitWebhookService;
import io.livekit.server.WebhookReceiver;
import livekit.LivekitWebhook.WebhookEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/livekit")
@RequiredArgsConstructor
public class LiveKitWebhookController {

    private final LiveKitWebhookService webhookService;
    @Value("${livekit.api.key}")
    private String apiKey;
    @Value("${livekit.api.secret}")
    private String apiSecret;

    @PostMapping(value = "/webhook", consumes = "application/webhook+json")
    public ResponseEntity<String> receiveWebhook(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody String body) {

        try {
            WebhookReceiver webhookReceiver = new WebhookReceiver(apiKey, apiSecret);
            WebhookEvent event = webhookReceiver.receive(body, authHeader);

            log.info("Received LiveKit Webhook Event - Type: {}, ID: {}",
                    event.getEvent(), event.getId());

            webhookService.handleWebhookEvent(event);

            return ResponseEntity.ok("ok");

        } catch (Exception e) {
            log.error("Error processing webhook event", e);
            return ResponseEntity.ok("error");
        }
    }
}
