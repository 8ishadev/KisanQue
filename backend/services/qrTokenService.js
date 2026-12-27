const crypto = require('crypto');
const QRCode = require('qrcode');
const ApiError = require('../utils/ApiError');

/**
 * Generates a unique, human-readable booking token such as KQ-20261227-A9F3.
 */
const generateTokenNumber = (slotDate) => {
  const datePart = (slotDate || new Date().toISOString().slice(0, 10)).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `KQ-${datePart}-${randomPart}`;
};

/**
 * Encodes booking verification details into a PNG base64 Data URL.
 */
const generateQrDataUrl = async ({ tokenNumber, bookingId, centreId, slotId }) => {
  const payload = JSON.stringify({
    app: 'KisanQue',
    tokenNumber,
    bookingId: String(bookingId),
    centreId: String(centreId),
    slotId: String(slotId),
  });

  return QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    color: {
      dark: '#064e3b',
      light: '#ffffff',
    },
  });
};

/**
 * Extracts a normalized tokenNumber from either a plain token string or JSON QR payload.
 */
const parseVerificationInput = ({ tokenNumber, qrData, payload }) => {
  const raw = (tokenNumber || qrData || payload || '').trim();
  if (!raw) {
    throw new ApiError(400, 'Please provide a token number or QR payload.');
  }

  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.tokenNumber === 'string' && parsed.tokenNumber.trim()) {
        return parsed.tokenNumber.trim().toUpperCase();
      }
    } catch {
      throw new ApiError(400, 'Invalid QR payload format.');
    }
  }

  return raw.toUpperCase();
};

module.exports = {
  generateTokenNumber,
  generateQrDataUrl,
  parseVerificationInput,
};
