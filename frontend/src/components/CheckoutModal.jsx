import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  X,
  Lock,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Landmark,
  Wallet,
  ArrowRight,
} from 'lucide-react';
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  markOrderFailed,
} from '../api/orders/ordersApi';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/media';

const PAYMENT_METHODS = [
  {
    id: 'upi',
    label: 'UPI',
    subtitle: 'GPay, PhonePe, Paytm, BHIM',
    icon: Smartphone,
    razorpayBlock: 'upi',
  },
  {
    id: 'card',
    label: 'Card',
    subtitle: 'Visa, Mastercard, RuPay',
    icon: CreditCard,
    razorpayBlock: 'card',
  },
  {
    id: 'netbanking',
    label: 'NetBanking',
    subtitle: 'HDFC, SBI, ICICI, Axis & more',
    icon: Landmark,
    razorpayBlock: 'netbanking',
  },
  {
    id: 'wallet',
    label: 'Wallets',
    subtitle: 'Amazon Pay, Mobikwik & more',
    icon: Wallet,
    razorpayBlock: 'wallet',
  },
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutModal({ open, onClose, website, template, theme, themeOverrides = null, onSuccess }) {
  const { user } = useAuth();
  const [selectedMethod, setSelectedMethod] = useState('netbanking');
  const [payerName, setPayerName] = useState('');
  const [payerEmail, setPayerEmail] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [processing, setProcessing] = useState(false);
  const [sdkOpen, setSdkOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && website) {
      setError('');
      setSdkOpen(false);
      setPayerName(website.founder_name || user?.name || website.company_name || '');
      setPayerEmail(website.contact?.email || user?.email || '');
      setPayerPhone(website.contact?.phone || '');
    }
  }, [open, website, user]);

  if (!open || !template || !website) return null;

  const activeMethodObj = PAYMENT_METHODS.find((m) => m.id === selectedMethod) || PAYMENT_METHODS[0];

  const handleRazorpayCheckout = async () => {
    setError('');
    setProcessing(true);

    try {
      const sdkReady = await loadRazorpayScript();
      if (!sdkReady) {
        throw new Error('Could not load Razorpay Checkout. Please check your internet connection and try again.');
      }

      const billingName = payerName.trim() || website.founder_name || user?.name || website.company_name;

      const orderRes = await createRazorpayOrder({
        website_id: website._id,
        template_id: template._id,
        tier_key: template.tier_key,
        payer_name: billingName,
        preferred_method: selectedMethod,
        theme_overrides: themeOverrides && typeof themeOverrides === 'object' ? themeOverrides : null,
      });

      const options = {
        key: orderRes.key_id,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'Buildit',
        description: `${template.tier_name} Plan — ${website.company_name}`,
        order_id: orderRes.order_id,
        prefill: {
          name: billingName,
          email: payerEmail.trim() || user?.email || '',
          contact: payerPhone.trim() || '',
          ...(selectedMethod !== 'upi' ? { method: selectedMethod } : {}),
        },
        ...(selectedMethod !== 'upi'
          ? {
              config: {
                display: {
                  blocks: {
                    preferred: {
                      name: `Pay via ${activeMethodObj.label}`,
                      instruments: [{ method: activeMethodObj.razorpayBlock }],
                    },
                  },
                  sequence: ['block.preferred'],
                  preferences: {
                    show_default_blocks: true,
                  },
                },
              },
            }
          : {}),
        theme: {
          color: '#166aea',
        },
        handler: async (response) => {
          setSdkOpen(false);
          try {
            const verifyRes = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              website_id: website._id,
              payer_name: billingName,
            });
            setProcessing(false);
            onSuccess(verifyRes);
          } catch (verifyErr) {
            setProcessing(false);
            setError(verifyErr.message || 'Payment verification failed. Please contact support.');
          }
        },
        modal: {
          ondismiss: () => {
            setSdkOpen(false);
            setProcessing(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', async (failEvent) => {
        const description =
          (failEvent && failEvent.error && failEvent.error.description) ||
          'Payment could not be completed. Please try again.';
        setSdkOpen(false);
        setError(description);
        setProcessing(false);
        try {
          await markOrderFailed({
            razorpay_order_id: orderRes.order_id,
            reason: description,
          });
        } catch {

        }
      });

      setSdkOpen(true);
      razorpayInstance.open();
    } catch (err) {
      if (err.status === 404) {
        setError(
          'Payment route not found on the server. Please restart the backend server (Ctrl+C, then npm run dev or npm start in backend/) so the latest Razorpay routes are loaded.'
        );
      } else {
        setError(err.message || 'Could not initiate checkout. Please try again.');
      }
      setProcessing(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={sdkOpen ? { visibility: 'hidden', pointerEvents: 'none' } : undefined}
    >
      <div className="modal-panel" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={16} color="#101585" />
              <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20, fontWeight: 500 }}>
                Checkout
              </h3>
            </div>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#4b5563' }}>
              Choose your payment method to continue securely with Razorpay.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          <div
            style={{
              background: '#f1f5f9',
              border: '1px solid #e8e6e6',
              borderRadius: 16,
              padding: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13, color: '#4b5563' }}>Business</span>
              <strong style={{ fontSize: 14 }}>{website.company_name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13, color: '#4b5563' }}>Industry</span>
              <span className="badge badge-soft-blue">
                {theme?.industry_label || website.industry}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13, color: '#4b5563' }}>Selected Plan</span>
              <strong style={{ fontSize: 14 }}>{template.tier_name}</strong>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid #d0d0d0', margin: '4px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 500, fontSize: 15 }}>Total Payable</span>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 28,
                  fontWeight: 500,
                  color: '#000000',
                  letterSpacing: '-0.02em',
                }}
              >
                {formatINR(template.price)}
              </span>
            </div>
          </div>

          <div className="field">
            <span className="label">Select Payment Method</span>
            <div className="payment-method-grid">
              {PAYMENT_METHODS.map((item) => {
                const Icon = item.icon;
                const isActive = selectedMethod === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`payment-method-card ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedMethod(item.id)}
                  >
                    <span className="payment-method-icon">
                      <Icon size={18} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, color: '#000000' }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: 12, color: '#4b5563', marginTop: 2 }}>
                        {item.subtitle}
                      </div>
                    </div>
                    <span className="payment-method-radio" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            {selectedMethod === 'upi' && (
              <span className="hint" style={{ marginTop: 4 }}>
                On desktop browsers, UPI opens as a QR code to scan with your phone. You can also switch to Card, NetBanking, or Wallet inside Razorpay for instant browser checkout.
              </span>
            )}
          </div>

          <div className="form-grid" style={{ gap: 12 }}>
            <div className="field field-full">
              <label className="label" htmlFor="payer-name">
                Full Name
              </label>
              <input
                id="payer-name"
                className="input"
                placeholder="Billing name"
                value={payerName}
                onChange={(e) => setPayerName(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="payer-email">
                Email Address
              </label>
              <input
                id="payer-email"
                type="email"
                className="input"
                placeholder="receipt@company.com"
                value={payerEmail}
                onChange={(e) => setPayerEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="payer-phone">
                Mobile Number
              </label>
              <input
                id="payer-phone"
                className="input"
                placeholder="+91 98765 43210"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="alert alert-info" style={{ fontSize: 13 }}>
            <ShieldCheck size={17} color="#101585" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Protected by 256-bit SSL encryption via Razorpay. Your website link publishes live immediately after confirmation.
            </span>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: '#4b5563', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <CheckCircle2 size={14} color="#101585" />
            Secured by Razorpay
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={processing}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleRazorpayCheckout}
              disabled={processing}
            >
              {processing ? (
                <>
                  <div className="spinner" style={{ width: 16, height: 16 }} />
                  Opening {activeMethodObj.label}...
                </>
              ) : (
                <>
                  Pay {formatINR(template.price)} with {activeMethodObj.label}
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
