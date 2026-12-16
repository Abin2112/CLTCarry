import test from 'node:test';
import assert from 'node:assert/strict';
import {zohoEmailRequest} from '../src/lib/email';
const env={ZOHO_EMAIL_ENDPOINT:'https://cpaas.zoho.in/v1.1/email',ZOHO_EMAIL_API_KEY:'test-only-key',EMAIL_FROM:'orders@example.com'};
const message={to:'customer@example.com',subject:'Order confirmed',text:'One case and three perfumes',reference:'CLT-test:email'};
test('Zoho CPaaS email payload uses agent auth and nested recipients',()=>{
 const request=zohoEmailRequest(message,env);
 const payload=JSON.parse(request.options.body);
 assert.equal(request.url,env.ZOHO_EMAIL_ENDPOINT);
 assert.equal(request.options.headers.Authorization,'Zoho-enczapikey test-only-key');
 assert.deepEqual(payload.to,[{email_address:{address:message.to}}]);
 assert.equal(payload.from.address,env.EMAIL_FROM);
 assert.equal(payload.textbody,message.text);
 assert.equal(payload.client_reference,message.reference);
 assert.equal(request.options.redirect,'error');
});
test('email credentials cannot be sent to untrusted endpoints',()=>{
 for(const endpoint of ['http://cpaas.zoho.in/v1.1/email','https://example.com/v1.1/email','https://cpaas.zoho.in.evil.com/v1.1/email','https://cpaas.zoho.in/v1.1/email?token=x'])assert.throws(()=>zohoEmailRequest(message,{...env,ZOHO_EMAIL_ENDPOINT:endpoint}));
 assert.throws(()=>zohoEmailRequest(message,{}));
});
