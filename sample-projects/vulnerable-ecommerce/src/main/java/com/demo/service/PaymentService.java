package com.demo.service;

import java.io.ByteArrayInputStream;
import java.io.ObjectInputStream;
import java.security.MessageDigest;

public class PaymentService {

    // VULNERABILITY 6: Weak Cryptographic Hash MD5 (CWE-327)
    public byte[] generateTransactionFingerprint(String payload) throws Exception {
        MessageDigest md = MessageDigest.getInstance("MD5");
        return md.digest(payload.getBytes("UTF-8"));
    }

    // VULNERABILITY 7: Insecure Deserialization of Untrusted Byte Stream (CWE-502)
    public Object deserializePaymentToken(byte[] untrustedData) throws Exception {
        ByteArrayInputStream bais = new ByteArrayInputStream(untrustedData);
        ObjectInputStream ois = new ObjectInputStream(bais);
        return ois.readObject();
    }
}
