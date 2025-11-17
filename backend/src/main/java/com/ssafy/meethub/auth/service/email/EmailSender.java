package com.ssafy.meethub.auth.service.email;

import com.ssafy.meethub.auth.exception.AuthErrorCode;
import com.ssafy.meethub.common.exception.BusinessException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

@Slf4j
@Component
@RequiredArgsConstructor
public class EmailSender {

    private static final String ENCODING = "UTF-8";

    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;

    @Value("${app.email.from}")
    private String fromEmail;

    @Async
    public void sendVerificationCode(String to, String code, long validityMinutes) {
        Map<String, Object> variables = Map.of(
                "verificationCode", code,
                "validityMinutes", validityMinutes
        );
        send(to, EmailTemplate.VERIFICATION_SUBJECT, EmailTemplate.VERIFICATION_TEMPLATE, variables);
    }

    @Async
    public void sendShareNotification(String to, String ownerName, Map<String, String> resourceInfo, String targetUrl) {
        Map<String, Object> variables = Map.of(
                "ownerName", ownerName,
                "resourceType", resourceInfo.get("resourceType"),
                "resourceName", resourceInfo.get("resourceName"),
                "resourcePermission", resourceInfo.get("resourcePermission"),
                "targetUrl", targetUrl
        );
        send(to, EmailTemplate.SHARE_NOTIFICATION_SUBJECT, EmailTemplate.SHARE_NOTIFICATION_TEMPLATE, variables);
    }

    private void send(String to, String subject, String templateName, Map<String, Object> variables) {
        try {
            MimeMessage message = createMessage(to, subject, templateName, variables);
            mailSender.send(message);
            log.info("이메일 발송 완료 - 수신자: {}", to);
        } catch (MessagingException e) {
            log.error("이메일 발송 실패 - 수신자: {}", to, e);
            throw new BusinessException(AuthErrorCode.EMAIL_SEND_FAILED);
        }
    }

    private MimeMessage createMessage(String to, String subject, String templateName,
                                      Map<String, Object> variables) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, ENCODING);

        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(processTemplate(templateName, variables), true);

        return message;
    }

    private String processTemplate(String templateName, Map<String, Object> variables) {
        Context context = new Context();
        context.setVariables(variables);
        return templateEngine.process(templateName, context);
    }
}
