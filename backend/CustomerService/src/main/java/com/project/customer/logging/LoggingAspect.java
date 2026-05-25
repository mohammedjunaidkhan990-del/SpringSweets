package com.project.customer.logging;

import org.aspectj.lang.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class LoggingAspect {

    private static final Logger logger = LoggerFactory.getLogger(LoggingAspect.class);

    @Before("execution(* com.project.customer.service.*.*(..)) || execution(* com.project.customer.controller.*.*(..))")
    public void beforeMethods() {
        logger.info("✅ Method execution started.");
    }

    @After("execution(* com.project.customer.service.*.*(..)) || execution(* com.project.customer.controller.*.*(..))")
    public void afterMethods() {
        logger.info("✅ Method execution completed.");
    }

    @AfterThrowing(pointcut = "execution(* com.project.customer.service.*.*(..)) || execution(* com.project.customer.controller.*.*(..))", throwing = "ex")
    public void afterExceptionThrown(Exception ex) {
        logger.error("❌ Exception occurred: {}", ex.getMessage(), ex);
    }
}
