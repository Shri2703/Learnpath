import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from '../../components/common/Modal.jsx';
import { paymentService } from '../../services/payment.service.js';
import { loadRazorpayScript } from '../../utils/loadRazorpayScript.js';
import { formatCurrency } from '../../utils/formatters.js';
import { extractErrorMessage } from '../../services/api.js';
import { useAuth } from '../../hooks/useAuth.js';

// step: 'summary' | 'processing' | 'success' | 'failed'
export function PurchaseFlow({ course, isOpen, onClose, onSuccess }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('summary');
  const [errorMessage, setErrorMessage] = useState('');

  function reset() {
    setStep('summary');
    setErrorMessage('');
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleProceed() {
    setStep('processing');
    try {
      const order = await paymentService.createOrder(course._id || course.id);
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Failed to load Razorpay checkout. Please check your connection.');
      }

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'LearnPath',
        description: order.course.title,
        order_id: order.orderId,
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: { color: '#1d63e0' },
        handler: async (response) => {
          try {
            const result = await paymentService.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setStep('success');
            onSuccess?.(result.enrollment);
          } catch (err) {
            setErrorMessage(extractErrorMessage(err));
            setStep('failed');
          }
        },
        modal: {
          ondismiss: () => {
            setStep((current) => (current === 'processing' ? 'summary' : current));
            toast('Payment cancelled', { icon: '⚠️' });
          },
        },
      });

      razorpay.on('payment.failed', () => {
        setErrorMessage('Your payment could not be completed. Please try again.');
        setStep('failed');
      });

      razorpay.open();
    } catch (err) {
      setErrorMessage(extractErrorMessage(err));
      setStep('failed');
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={step === 'summary' ? 'Order Summary' : ''} maxWidth="max-w-md">
      {step === 'summary' || step === 'processing' ? (
        <div>
          <div className="rounded-xl border border-navy-100 bg-navy-50/60 p-4">
            <div className="flex items-center gap-3">
              <img src={course.thumbnail} alt={course.title} className="h-14 w-20 rounded-lg object-cover" />
              <div>
                <p className="text-sm font-semibold text-navy-900">{course.title}</p>
                <p className="text-xs text-navy-500">{course.instructor?.name}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-navy-600">
              <span>Course price</span>
              <span>{formatCurrency(course.price)}</span>
            </div>
            <div className="flex justify-between text-navy-600">
              <span>Tax</span>
              <span>Included</span>
            </div>
            <hr className="border-navy-100" />
            <div className="flex justify-between text-base font-bold text-navy-900">
              <span>Total</span>
              <span>{formatCurrency(course.price)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleProceed}
            disabled={step === 'processing'}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-accent-600 py-3 text-sm font-semibold text-white transition hover:bg-accent-700 disabled:opacity-70"
          >
            <ShieldCheck className="h-4 w-4" />
            {step === 'processing' ? 'Opening secure checkout...' : 'Proceed to Payment'}
          </button>
          <p className="mt-3 text-center text-xs text-navy-400">
            Payments are securely processed by Razorpay. We never store your card details.
          </p>
        </div>
      ) : null}

      {step === 'success' ? (
        <div className="py-4 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h3 className="mt-4 text-lg font-bold text-navy-900">Payment Successful 🎉</h3>
          <p className="mt-1 text-sm text-navy-500">You are now enrolled in {course.title}.</p>
          <button
            type="button"
            onClick={() => {
              handleClose();
              navigate(`/learn/${course._id || course.id}`);
            }}
            className="mt-6 w-full rounded-lg bg-navy-900 py-3 text-sm font-semibold text-white transition hover:bg-navy-800"
          >
            Start Learning
          </button>
        </div>
      ) : null}

      {step === 'failed' ? (
        <div className="py-4 text-center">
          <XCircle className="mx-auto h-14 w-14 text-red-500" />
          <h3 className="mt-4 text-lg font-bold text-navy-900">Payment Failed</h3>
          <p className="mt-1 text-sm text-navy-500">{errorMessage || 'Please try again.'}</p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 w-full rounded-lg bg-navy-900 py-3 text-sm font-semibold text-white transition hover:bg-navy-800"
          >
            Retry Payment
          </button>
        </div>
      ) : null}
    </Modal>
  );
}
