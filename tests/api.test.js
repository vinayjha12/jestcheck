const axios = require('axios');

// ==================== CONFIGURATION ====================
const BASE_URL = 'https://ocapicep-internal-qa.netgear.com/api/v2';

const COMMON_HEADERS = {
    "Content-Type": "application/json"
};

// Configure axios defaults
axios.defaults.validateStatus = function (status) {
    return status >= 200 && status < 600; // Don't throw on any status
};

// ==================== TEST SUITE ====================
describe('API Test Suite', () => {

    test('TC001 - Successful user registration with required and optional fields', async () => {
            const url = `${BASE_URL}/ocRegister_MFA`;
            const headers = {
                ...COMMON_HEADERS,
                'Content-Type': 'application/json',
                'x-dreamfactory-api-key': '175208f843081dc7d9addad1e372c51c04c4c3dd54834a500d85955f71742a34',
                'x-dreamfactory-session-token': 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...'
            };
            const payload = {
                "firstName": "fnamedemo",
                "lastName": "lnamedemo",
                "email": "newuser.test@example.com",
                "password": "Password@123",
                "country": "IN",
                "language": "en",
                "receiveCommunications": "0",
                "mailProgram": "1"
            };

            const response = await axios.post(url, payload, {
                headers,
                validateStatus: () => true
            });

            expect(response.status).toBe(200);
            expect(response.data.meta.code).toBe(200);
            expect(response.data.data).toEqual(expect.objectContaining({
                _type: 'AccessTokenV2',
                token: expect.any(String),
                userId: expect.any(String),
                authCompleted: true
            }));
        });

    test('TC002 - Attempt to register with an existing email', async () => {
            const url = `${BASE_URL}/ocRegister_MFA`;
            const headers = {
                ...COMMON_HEADERS,
                'Content-Type': 'application/json',
                'x-dreamfactory-api-key': '175208f843081dc7d9addad1e372c51c04c4c3dd54834a500d85955f71742a34',
                'x-dreamfactory-session-token': 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...'
            };
            const payload = {
                "firstName": "fnamedemo",
                "lastName": "lnamedemo",
                "email": "existing.user@example.com",
                "password": "Password@123",
                "country": "US"
            };

            const response = await axios.post(url, payload, {
                headers,
                validateStatus: () => true // Handle all status codes in assertions
            });

            expect(response.status).toBe(200);
            expect(response.data).toEqual({
                "meta": {
                    "code": 400,
                    "error": 9013,
                    "message": "Account already exists"
                }
            });
        });

    test('TC003 - Attempt to register without a required field (firstName)', async () => {
            const url = `${BASE_URL}/ocRegister_MFA`;
            const headers = {
                ...COMMON_HEADERS,
                'x-dreamfactory-api-key': '175208f843081dc7d9addad1e372c51c04c4c3dd54834a500d85955f71742a34',
                'x-dreamfactory-session-token': 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...'
            };
            const payload = {
                "lastName": "lnamedemo",
                "email": "test.user@example.com",
                "password": "Password@123",
                "country": "US"
            };

            const response = await axios.post(url, payload, {
                headers,
                validateStatus: () => true
            });

            expect(response.status).toBe(200);
            expect(response.data).toMatchObject({
                "meta": {
                    "code": 400,
                    "error": 9001,
                    "message": "Resource validation error"
                }
            });
        });

    test('TC004 - Attempt to register with an invalid email format', async () => {
        const url = `${BASE_URL}/ocRegister_MFA`;
        const headers = {
            ...COMMON_HEADERS,
            'x-dreamfactory-api-key': '175208f843081dc7d9addad1e372c51c04c4c3dd54834a500d85955f71742a34',
            'x-dreamfactory-session-token': 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...'
        };
        const payload = {
            "firstName": "fnamedemo",
            "lastName": "lnamedemo",
            "email": "invalid-email",
            "password": "Password@123",
            "country": "US"
        };

        const response = await axios.post(url, payload, {
            headers,
            validateStatus: () => true
        });

        expect(response.status).toBe(200);
        expect(response.data).toEqual({
            "meta": {
                "code": 400,
                "error": 9001,
                "message": "Resource validation error",
                "validationErrors": {
                    "_type": "_Collection",
                    "items": [
                        {
                            "propertyPath": "email",
                            "invalidValue": "invalid-email",
                            "message": "Email must be between 6-190 symbols in public email format"
                        }
                    ]
                }
            }
        });
    });

    test('TC005 - Attempt to register with a password that does not meet complexity requirements', async () => {
            const url = `${BASE_URL}/ocRegister_MFA`;
            const headers = {
                'Content-Type': 'application/json',
                'x-dreamfactory-api-key': '175208f843081dc7d9addad1e372c51c04c4c3dd54834a500d85955f71742a34',
                'x-dreamfactory-session-token': 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...'
            };
            const payload = {
                "firstName": "fnamedemo",
                "lastName": "lnamedemo",
                "email": "test.user@example.com",
                "password": "weak",
                "country": "US"
            };

            const response = await axios.post(url, payload, {
                headers,
                validateStatus: () => true
            });

            expect(response.status).toBe(200);
            expect(response.data).toEqual({
                "meta": {
                    "code": 400,
                    "error": 9001,
                    "message": "Resource validation error"
                }
            });
        });

    test('TC006 - Attempt to register without x-dreamfactory-api-key header', async () => {
            const url = `${BASE_URL}/ocRegister_MFA`;
            const headers = {
                ...COMMON_HEADERS,
                'Content-Type': 'application/json',
                'x-dreamfactory-session-token': 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...'
            };
            const payload = {
                "firstName": "fnamedemo",
                "lastName": "lnamedemo",
                "email": "test.user@example.com",
                "password": "Password@123",
                "country": "US"
            };

            const response = await axios.post(url, payload, {
                headers,
                validateStatus: () => true
            });

            expect(response.status).toBe(401);
            expect(response.data).toEqual({
                "meta": {
                    "code": 401,
                    "message": "Unauthorized"
                }
            });
        });

    test('TC007 - Attempt to register with an invalid x-dreamfactory-session-token', async () => {
            const url = `${BASE_URL}/ocRegister_MFA`;
            const headers = {
                ...COMMON_HEADERS,
                'Content-Type': 'application/json',
                'x-dreamfactory-api-key': '175208f843081dc7d9addad1e372c51c04c4c3dd54834a500d85955f71742a34',
                'x-dreamfactory-session-token': 'invalid-token'
            };
            const payload = {
                "firstName": "fnamedemo",
                "lastName": "lnamedemo",
                "email": "test.user@example.com",
                "password": "Password@123",
                "country": "US"
            };

            const response = await axios.post(url, payload, {
                headers,
                validateStatus: () => true
            });

            expect(response.status).toBe(200);
            expect(response.data).toEqual({
                "meta": {
                    "code": 400,
                    "error": 9414,
                    "message": "X-Dreamfactory-Session-Token is Invalid"
                }
            });
        });

    test('TC008 - Attempt to register with an expired x-dreamfactory-session-token', async () => {
            const url = `${BASE_URL}/ocRegister_MFA`;
            const headers = {
                ...COMMON_HEADERS,
                'x-dreamfactory-api-key': '175208f843081dc7d9addad1e372c51c04c4c3dd54834a500d85955f71742a34',
                'x-dreamfactory-session-token': 'expired-token-value'
            };
            const payload = {
                "firstName": "fnamedemo",
                "lastName": "lnamedemo",
                "email": "test.user@example.com",
                "password": "Password@123",
                "country": "US"
            };

            const response = await axios.post(url, payload, {
                headers,
                validateStatus: () => true
            });

            expect(response.status).toBe(200);
            expect(response.data).toEqual({
                "meta": {
                    "code": 400,
                    "error": 9413,
                    "message": "X-Dreamfactory-Session-Token is expired"
                }
            });
        });

    test('TC009 - Attempt to register with an invalid payload (malformed JSON)', async () => {
            const url = `${BASE_URL}/ocRegister_MFA`;
            const headers = {
                'Content-Type': 'application/json',
                'x-dreamfactory-api-key': '175208f843081dc7d9addad1e372c51c04c4c3dd54834a500d85955f71742a34',
                'x-dreamfactory-session-token': 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...'
            };
            const payload = '{ "email": "test@test.com", "password": "Pass@1" ';

            const response = await axios.post(url, payload, {
                headers,
                validateStatus: () => true
            });

            expect(response.status).toBe(200);
            expect(response.data).toEqual({
                "meta": {
                    "code": 400,
                    "error": 9277,
                    "message": "Invalid payload"
                }
            });
        });

});
