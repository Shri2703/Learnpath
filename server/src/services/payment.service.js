import crypto from 'node:crypto';
import { Course, Payment, Enrollment } from '../models/index.js';
import { razorpay } from '../config/razorpay.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { PAYMENT_STATUS, CURRENCY } from '../constants/index.js';

const toPaise = (rupees) => Math.round(rupees * 100);

// Creates a Razorpay order for a course purchase. The price is always read
// from the database — the frontend never dictates the amount.
export async function createOrder(studentId, courseId) {
  const course = await Course.findById(courseId);
  if (!course) throw ApiError.notFound('Course not found.');
  if (!course.isPublished) throw ApiError.badRequest('This course is not available for purchase.');

  const alreadyEnrolled = await Enrollment.exists({ student: studentId, course: courseId });
  if (alreadyEnrolled) throw ApiError.conflict('You are already enrolled in this course.');

  const amount = toPaise(course.price);

  const razorpayOrder = await razorpay.orders.create({
    amount,
    currency: CURRENCY,
    receipt: `rcpt_${courseId}_${Date.now()}`,
    notes: { courseId: String(courseId), studentId: String(studentId) },
  });

  const payment = await Payment.create({
    student: studentId,
    course: courseId,
    razorpayOrderId: razorpayOrder.id,
    amount,
    currency: CURRENCY,
    status: PAYMENT_STATUS.CREATED,
  });

  return {
    orderId: razorpayOrder.id,
    amount,
    currency: CURRENCY,
    keyId: env.razorpayKeyId,
    paymentId: payment._id,
    course: {
      id: course._id,
      title: course.title,
      thumbnail: course.thumbnail,
      price: course.price,
    },
  };
}

function isSignatureValid({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(razorpay_signature, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

// Verifies the Razorpay signature server-side and, only on success, marks
// the payment SUCCESS and creates the enrollment. Safe to call more than
// once for the same order (idempotent for duplicate client callbacks).
export async function verifyPayment(studentId, payload) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = payload;

  const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id, student: studentId });
  if (!payment) throw ApiError.notFound('Payment order not found.');

  if (payment.status === PAYMENT_STATUS.SUCCESS) {
    const enrollment = await Enrollment.findOne({ payment: payment._id }).populate('course');
    return { payment, enrollment };
  }

  const valid = isSignatureValid({ razorpay_order_id, razorpay_payment_id, razorpay_signature });

  if (!valid) {
    payment.status = PAYMENT_STATUS.FAILED;
    payment.razorpayPaymentId = razorpay_payment_id;
    await payment.save();
    throw ApiError.badRequest('Payment verification failed. Signature mismatch.');
  }

  payment.status = PAYMENT_STATUS.SUCCESS;
  payment.razorpayPaymentId = razorpay_payment_id;
  payment.razorpaySignature = razorpay_signature;
  await payment.save();

  let enrollment;
  try {
    enrollment = await Enrollment.create({
      student: studentId,
      course: payment.course,
      payment: payment._id,
    });
  } catch (err) {
    if (err.code === 11000) {
      // Duplicate callback raced an earlier successful verification.
      enrollment = await Enrollment.findOne({ student: studentId, course: payment.course });
    } else {
      throw err;
    }
  }

  await Course.findByIdAndUpdate(payment.course, { $inc: { studentsCount: 1 } });

  enrollment = await enrollment.populate('course');
  return { payment, enrollment };
}

export async function markPaymentFailed(studentId, razorpayOrderId) {
  const payment = await Payment.findOne({ razorpayOrderId, student: studentId });
  if (!payment) throw ApiError.notFound('Payment order not found.');
  if (payment.status === PAYMENT_STATUS.CREATED || payment.status === PAYMENT_STATUS.PENDING) {
    payment.status = PAYMENT_STATUS.FAILED;
    await payment.save();
  }
  return payment;
}

export async function getPaymentHistory(studentId) {
  return Payment.find({ student: studentId }).populate('course', 'title thumbnail').sort({
    createdAt: -1,
  });
}
