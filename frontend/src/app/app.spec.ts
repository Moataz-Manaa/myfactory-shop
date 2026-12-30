import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(App);
    page = fixture.nativeElement as HTMLElement;
    TestBed.tick();
  });

  it('shows every product with its price', async () => {
    http.expectOne('/api/products').flush([
      { id: 1, name: 'Notebook', priceCents: 350, inStock: true },
      { id: 3, name: 'Desk lamp', priceCents: 2490, inStock: false },
    ]);
    await fixture.whenStable();
    const rows = [...page.querySelectorAll('li')].map((row) => row.textContent);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain('Notebook');
    expect(rows[0]).toContain('€3.50');
    expect(rows[0]).not.toContain('Sold out');
    expect(rows[1]).toContain('Sold out');
  });

  it('asks only for what is in stock', async () => {
    http.expectOne('/api/products').flush([]);
    await fixture.whenStable();
    page.querySelector<HTMLInputElement>('input[type=checkbox]')?.click();
    TestBed.tick();
    http
      .expectOne('/api/products?inStock=true')
      .flush([{ id: 1, name: 'Notebook', priceCents: 350, inStock: true }]);
    await fixture.whenStable();
    expect(page.querySelectorAll('li')).toHaveLength(1);
  });

  it('says when the products cannot be loaded', async () => {
    http.expectOne('/api/products').flush(null, { status: 500, statusText: 'Broken' });
    await fixture.whenStable();
    expect(page.querySelector('[role=alert]')?.textContent).toContain("can't be loaded");
  });

  describe('search by name', () => {
    const products = [
      { id: 1, name: 'Notebook', priceCents: 350, inStock: true },
      { id: 3, name: 'Desk lamp', priceCents: 2490, inStock: false },
      { id: 4, name: 'Lamp shade', priceCents: 990, inStock: true },
    ];

    const type = async (text: string) => {
      const field = page.querySelector<HTMLInputElement>('input[type=search]')!;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };

    const names = () => [...page.querySelectorAll('li .name')].map((name) => name.textContent);

    beforeEach(async () => {
      http.expectOne('/api/products').flush(products);
      await fixture.whenStable();
    });

    it('keeps only the names that contain the text, without a new request', async () => {
      await type('lamp');
      expect(names()).toEqual(['Desk lamp', 'Lamp shade']);
      await type('sk la');
      expect(names()).toEqual(['Desk lamp']);
      http.verify();
    });

    it('ignores upper and lower case', async () => {
      await type('LAMP');
      expect(names()).toEqual(['Desk lamp', 'Lamp shade']);
      await type('noteBOOK');
      expect(names()).toEqual(['Notebook']);
    });

    it('shows all products again when the field is cleared', async () => {
      await type('lamp');
      await type('');
      expect(names()).toEqual(['Notebook', 'Desk lamp', 'Lamp shade']);
    });

    it('still applies after "Only in stock" is ticked', async () => {
      await type('lamp');
      page.querySelector<HTMLInputElement>('input[type=checkbox]')?.click();
      TestBed.tick();
      http.expectOne('/api/products?inStock=true').flush(products.filter((p) => p.inStock));
      await fixture.whenStable();
      expect(page.querySelector<HTMLInputElement>('input[type=search]')?.value).toBe('lamp');
      expect(names()).toEqual(['Lamp shade']);
    });
  });
});
