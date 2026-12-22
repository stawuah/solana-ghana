import {test,expect} from '@playwright/test';
test('signup, real account dashboard, CLI code, logout and login',async({page,request})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/portal');await expect(page).toHaveURL(/login/);
 await page.goto('/signup?track=anchor');await expect(page.getByLabel('Anchor Core')).toBeChecked();await page.getByLabel('Your name').fill('Akosua Builder');const email=`builder-${Date.now()}@example.com`;await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill('a-long-test-password');await page.getByRole('button',{name:'Create your account'}).click();
 await expect(page.getByRole('heading',{name:'Akwaaba, Akosua.'})).toBeVisible();await expect(page.getByText(email)).toBeVisible();await expect(page.getByRole('heading',{name:'Anchor Core'})).toBeVisible();await expect(page.getByRole('link',{name:'Open your lessons'})).toHaveAttribute('href',/anchor-core$/);
 await page.getByRole('link',{name:'Change track'}).click();await page.getByLabel('Systems Core').check();await page.getByRole('button',{name:'Continue'}).click();await expect(page.getByRole('heading',{name:'Systems Core'})).toBeVisible();
 const started=await (await request.post('/api/cli/start')).json();await page.goto('/connect?code='+started.user_code);await expect(page.getByText('Is this your terminal’s code?')).toBeVisible();await expect(page.getByRole('button',{name:'Connect GitHub'})).toBeDisabled();
 await page.goto('/portal');await page.getByRole('button',{name:'Sign out'}).click();await expect(page).toHaveURL(/login/);await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill('a-long-test-password');await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page).toHaveURL(/portal/);expect(errors).toEqual([]);
 await page.screenshot({path:'test-results/portal-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.reload();await expect(page.getByRole('heading',{name:'Akwaaba, Akosua.'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);await page.screenshot({path:'test-results/portal-mobile.png',fullPage:true});
});
test('landing page and signup stay within mobile viewport',async({page})=>{await page.setViewportSize({width:390,height:844});for(const path of ['/','/signup']){await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);}});
