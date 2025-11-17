package com.ssafy.meethub.auth.service;

import com.ssafy.meethub.auth.exception.AuthErrorCode;
import com.ssafy.meethub.auth.service.email.EmailSender;
import com.ssafy.meethub.auth.service.email.VerificationCodeGenerator;
import com.ssafy.meethub.auth.service.email.VerificationCodeStore;
import com.ssafy.meethub.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailVerificationService {

    private final VerificationCodeStore codeStore;
    private final EmailSender emailSender;
    private final VerificationCodeGenerator codeGenerator;

    @Value("${app.email.verification.expiration-minutes}")
    private long expirationMinutes;

    public void sendVerificationCode(String email) {
        String code = codeGenerator.generate();
        codeStore.save(email, code);
        emailSender.sendVerificationCode(email, code, expirationMinutes);

        log.info("이메일 인증 코드 발송 완료 - email: {}", email);
    }

    public void verifyCode(String email, String code) {
        String savedCode = codeStore.findCode(email)
                .orElseThrow(() -> new BusinessException(AuthErrorCode.INVALID_VERIFICATION_CODE));

        if (!savedCode.equals(code)) {
            throw new BusinessException(AuthErrorCode.INVALID_VERIFICATION_CODE);
        }

        codeStore.delete(email);
        log.info("이메일 인증 완료 - email: {}", email);
    }
}
