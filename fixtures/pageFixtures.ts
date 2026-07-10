import { test as base } from '@playwright/test';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminRoomsPage } from '../pages/AdminRoomsPage';
import { HomePage } from '../pages/HomePage';

type Fixtures = {
  adminLoginPage: AdminLoginPage;
  adminRoomsPage: AdminRoomsPage;
  homePage: HomePage;
};

export const test = base.extend<Fixtures>({
  adminLoginPage: async ({ page }, use) => {
    await use(new AdminLoginPage(page));
  },
  adminRoomsPage: async ({ page }, use) => {
    await use(new AdminRoomsPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});

export { expect } from '@playwright/test';
