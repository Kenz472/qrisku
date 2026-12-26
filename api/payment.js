const axios = require('axios');
const crypto = require('crypto');

class Qriskuu {
    constructor({
        apiKey,
        webhookSecret = '',
        baseURL = 'https://qriskuu.com'
    } = {}) {
        this.apiKey = apiKey;
        this.webhookSecret = webhookSecret;
        this.baseURL = baseURL;

        this.client = axios.create({
            baseURL: this.baseURL,
            headers: {
                'Content-Type': 'application/json',
                ...(this.apiKey && {
                    'X-API-Key': this.apiKey
                })
            },
            timeout: 10000
        });
    }

    _handleError(error) {
        if (error.response) {
            return {
                status: false,
                statusCode: error.response.status,
                message: error.response.data?.message || error.response.data?.error || 'Terjadi kesalahan pada server qriskuu.',
                data: error.response.data
            };
        }
        return {
            status: false,
            statusCode: 500,
            message: error.message || 'Network / internal error.',
            data: null
        };
    }

    payment = async (data) => {
        try {
            const response = await this.client.post('/payments', {
                amount: data.amount,
                ...(data.fee !== undefined && { fee: data.fee }),
                ...(data.method && { method: data.method })
            });

            return {
                status: true,
                statusCode: response.status,
                message: 'Transaction created successfully',
                Result: response.data.data
            };
        } catch (error) {
            return this._handleError(error);
        }
    };

    checkStatus = async (trxId) => {
        try {
            const response = await this.client.get(`/payments/${trxId}/status`);
            return {
                status: true,
                statusCode: response.status,
                Result: response.data.data
            };
        } catch (error) {
            return this._handleError(error);
        }
    };

    getProfile = async () => {
        try {
            const response = await this.client.get('/merchant/profile');
            return {
                status: true,
                statusCode: response.status,
                Result: response.data.data
            };
        } catch (error) {
            return this._handleError(error);
        }
    };

    verifyWebhook(rawBody, signatureHeader) {
        if (!this.webhookSecret) {
            throw new Error('webhookSecret belum diset.');
        }
        const received = String(signatureHeader || '').replace('sha256=', '');
        const expected = crypto
            .createHmac('sha256', this.webhookSecret)
            .update(rawBody)
            .digest('hex');

        return received === expected;
    }
}

module.exports = Qriskuu;