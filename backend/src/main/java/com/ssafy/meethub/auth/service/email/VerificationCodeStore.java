package com.ssafy.meethub.auth.service.email;

import java.util.Optional;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class VerificationCodeStore {

    private static final String KEY_PREFIX = "email:verification:";

    private final RedisTemplate<String, String> redisTemplate;

    @Value("${app.email.verification.expiration-minutes}")
    private long expirationMinutes;

    public void save(String email, String code) {
        String key = createKey(email);
        redisTemplate.opsForValue().set(key, code, expirationMinutes, TimeUnit.MINUTES);
    }

    public Optional<String> findCode(String email) {
        String key = createKey(email);
        String code = redisTemplate.opsForValue().get(key);
        return Optional.ofNullable(code);
    }

    public void delete(String email) {
        String key = createKey(email);
        redisTemplate.delete(key);
    }

    private String createKey(String email) {
        return KEY_PREFIX + email;
    }
}
