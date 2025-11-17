package com.ssafy.meethub.auth.service.email;

public final class EmailTemplate {

    public static final String VERIFICATION_SUBJECT = "[MeetHub] 이메일 인증을 완료해주세요";
    public static final String VERIFICATION_TEMPLATE = "email/verification";

    public static final String SHARE_NOTIFICATION_SUBJECT = "[MeetHub] 컨텐츠가 공유되었습니다";
    public static final String SHARE_NOTIFICATION_TEMPLATE = "email/share-notification";


    private EmailTemplate() {
    }
}
