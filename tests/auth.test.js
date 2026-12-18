import test from 'node:test';
import assert from 'node:assert/strict';
import {configured,checkAccess,issueSession,verifySession,sameOrigin} from '../lib/auth.js';
import {validPayload,schemaKeys} from '../lib/db.js';
process.env.ADMIN_ACCESS_KEY='A'.repeat(48);
process.env.AUTH_SECRET='B'.repeat(48);
test('auth checks and expiry',()=>{assert.equal(configured(),true);assert.equal(checkAccess('A'.repeat(48)),true);assert.equal(checkAccess('wrong'),false);let now=Date.now(),token=issueSession(now);assert.equal(verifySession(token,now),true);assert.equal(verifySession(token+'x',now),false);assert.equal(verifySession(token,now+13*3600000),false)});
test('same origin check',()=>{assert.equal(sameOrigin(new Request('https://km.test/api/login',{headers:{origin:'https://km.test'}})),true);assert.equal(sameOrigin(new Request('https://km.test/api/login',{headers:{origin:'https://other.test'}})),false)});
test('workspace validity',()=>{let p=Object.fromEntries(schemaKeys.map(k=>[k,[]]));p.checks={};p.demo=false;assert.equal(validPayload(p),true);assert.equal(validPayload({}),false)});
