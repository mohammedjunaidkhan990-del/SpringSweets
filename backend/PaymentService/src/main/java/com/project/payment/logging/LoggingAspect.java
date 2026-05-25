package com.project.payment.logging;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class LoggingAspect {

    private static final Logger logger = LoggerFactory.getLogger(LoggingAspect.class);

    @Before("execution(* com.project.payment.controller.*.*(..))")
    public void logBeforeController(JoinPoint joinPoint) {
        logger.info("[Controller] Entering - {}", joinPoint.getSignature());
    }

    @AfterReturning(pointcut = "execution(* com.project.payment.controller.*.*(..))", returning = "result")
    public void logAfterController(JoinPoint joinPoint, Object result) {
        logger.info("[Controller] Exiting - {} with result: {}", joinPoint.getSignature(), result);
    }

    @Before("execution(* com.project.payment.service.*.*(..))")
    public void logBeforeService(JoinPoint joinPoint) {
        logger.info("[Service] Entering - {}", joinPoint.getSignature());
    }

    @AfterReturning(pointcut = "execution(* com.project.payment.service.*.*(..))", returning = "result")
    public void logAfterService(JoinPoint joinPoint, Object result) {
        logger.info("[Service] Exiting - {} with result: {}", joinPoint.getSignature(), result);
    }

    @AfterThrowing(pointcut = "execution(* com.project.payment..*(..))", throwing = "error")
    public void logAfterThrowing(JoinPoint joinPoint, Throwable error) {
        logger.error("[Exception] in - {} with error: {}", joinPoint.getSignature(), error.getMessage());
    }
}
