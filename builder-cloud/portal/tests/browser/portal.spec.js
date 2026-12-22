import {createHash,randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {test,expect} from '@playwright/test';
test('signup, real account dashboard, CLI code, logout and login',async({page,request})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/portal');await expect(page).toHaveURL(/login/);
 await page.goto('/signup?track=core-research');await expect(page.getByLabel('Core Research')).toBeChecked();await page.getByLabel('Your name').fill('Akosua Builder');const email=`builder-${Date.now()}@example.com`;await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill('a-long-test-password');await page.getByRole('button',{name:'Create your account'}).click();
 await expect(page.getByRole('heading',{name:'Akwaaba, Akosua.'})).toBeVisible();await expect(page.getByText(email)).toBeVisible();await expect(page.getByRole('heading',{name:'Core Research'})).toBeVisible();await expect(page.getByRole('link',{name:'Open your lessons'})).toHaveAttribute('href',/rustlings-core$/);
 await page.getByRole('link',{name:'Change track'}).click();await page.getByLabel('Mobile & Consumer').check();await page.getByRole('button',{name:'Continue'}).click();await expect(page.getByRole('heading',{name:'Mobile & Consumer'})).toBeVisible();
 const started=await (await request.post('/api/cli/start')).json();await page.goto('/connect?code='+started.user_code);await expect(page.getByText('Is this your terminal’s code?')).toBeVisible();await expect(page.getByRole('button',{name:'Connect GitHub'})).toBeDisabled();
 await page.goto('/portal');await page.getByRole('button',{name:'Sign out'}).click();await expect(page).toHaveURL(/login/);await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill('a-long-test-password');await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page).toHaveURL(/portal/);expect(errors).toEqual([]);
 await page.screenshot({path:'test-results/portal-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.reload();await expect(page.getByRole('heading',{name:'Akwaaba, Akosua.'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);await page.screenshot({path:'test-results/portal-mobile.png',fullPage:true});
});
test('landing page and signup stay within mobile viewport',async({page})=>{await page.setViewportSize({width:390,height:844});for(const path of ['/','/signup']){await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);}});
test('forgot password request and choosing a new password',async({page})=>{
 const email=`reset-${Date.now()}@example.com`,fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth);
 await page.goto('/signup?track=core-research');await page.getByLabel('Your name').fill('Kofi Builder');await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill('a-long-test-password');await page.getByRole('button',{name:'Create your account'}).click();await expect(page).toHaveURL(/portal/);await page.context().clearCookies();
 await page.setViewportSize({width:390,height:844});
 // An address with no account, so nothing is sent.
 await page.goto('/login');await page.getByRole('link',{name:'Forgot password?'}).click();await expect(page).toHaveURL(/forgot/);await page.getByLabel('Email address').fill('nobody-'+email);await page.getByRole('button',{name:'Send reset link'}).click();await expect(page.getByRole('status')).toContainText('nobody-'+email);expect(await fits()).toBe(true);
 // Stand in for the emailed link by saving a known token.
 const secret=randomBytes(32).toString('hex'),database=new DatabaseSync('./data/e2e.sqlite');database.exec('PRAGMA busy_timeout=5000');
 database.prepare('INSERT INTO resets SELECT ?,id,? FROM users WHERE email=?').run(createHash('sha256').update(secret).digest('hex'),Math.floor(Date.now()/1000)+600,email);database.close();
 await page.goto('/reset#'+secret);await page.getByLabel('New password',{exact:true}).fill('another-long-password');await page.getByLabel('Repeat new password').fill('a-different-password');await page.getByRole('button',{name:'Save new password'}).click();await expect(page.locator('.notice.error')).toContainText('match');expect(await fits()).toBe(true);
 await page.getByLabel('Repeat new password').fill('another-long-password');await page.getByRole('button',{name:'Save new password'}).click();await expect(page.getByRole('heading',{name:'Akwaaba, Kofi.'})).toBeVisible();
 await page.context().clearCookies();await page.goto('/reset#'+secret);await page.getByLabel('New password',{exact:true}).fill('another-long-password');await page.getByLabel('Repeat new password').fill('another-long-password');await page.getByRole('button',{name:'Save new password'}).click();await expect(page.locator('.notice.error')).toContainText('already used');
 await page.goto('/login');await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill('another-long-password');await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page).toHaveURL(/portal/);
});
test('workspace menu, finder and retired tracks on a phone',async({page})=>{
 const email=`menu-${Date.now()}@example.com`;await page.setViewportSize({width:375,height:812});
 await page.goto('/signup?track=agentic-payments');await page.getByLabel('Your name').fill('Efua Builder');await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill('a-long-test-password');await page.getByRole('button',{name:'Create your account'}).click();await expect(page.getByRole('heading',{name:'Agentic Payments'})).toBeVisible();
 await page.getByLabel('Find a course or page').fill('x402');await expect(page.getByRole('listitem').getByRole('link',{name:'Solana x402 overview'})).toBeVisible();await page.keyboard.press('Escape');
 await expect(page.getByRole('button',{name:'Sign out'})).toBeHidden();await page.getByRole('button',{name:'Open menu'}).click();await page.getByRole('link',{name:'Connections'}).click();await expect(page).toHaveURL(/connect/);await expect(page.getByRole('button',{name:'Sign out'})).toBeHidden();
 // Accounts on a track that no longer exists choose again.
 const database=new DatabaseSync('./data/e2e.sqlite');database.exec('PRAGMA busy_timeout=5000');database.prepare('UPDATE users SET track=? WHERE email=?').run('validators',email);database.close();
 await page.goto('/portal');await expect(page).toHaveURL(/track/);await page.getByLabel('Core Research').check();await page.getByRole('button',{name:'Continue'}).click();await expect(page.getByRole('heading',{name:'Core Research'})).toBeVisible();
});
