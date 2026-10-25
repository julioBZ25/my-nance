import { expect, test } from '@playwright/test';
import { type Cat, planTotal } from '../src/entities/finance';
import { proposeBudget } from '../src/features/configure-budget';

const category = (id: string, budget: number, kind: Cat['kind']): Cat => ({
  id,
  name: id,
  budget,
  kind,
  icon: 0,
});

test('50/30/20 accounts for fixed commitments before distributing variable needs and wants', () => {
  const draft = [
    category('home', 1000, 'fixed'),
    category('netflix', 100, 'fixed'),
    category('food', 400, 'variable'),
    category('fun', 150, 'variable'),
  ];
  const result = proposeBudget(draft, 4000);
  expect(result.viable).toBe(true);
  expect(result.categories.find((c) => c.id === 'food')?.budget).toBe(1000);
  expect(result.categories.find((c) => c.id === 'fun')?.budget).toBe(1100);
  expect(result.categories.find((c) => c.id === 'saving')?.budget).toBe(800);
  expect(planTotal(result.categories)).toBe(4000);
  expect(draft[2].budget).toBe(400);
});

test('fallback reserves fifteen percent of the remainder and splits the rest seventy-five / twenty-five', () => {
  const result = proposeBudget(
    [
      category('home', 2500, 'fixed'),
      category('food', 400, 'variable'),
      category('fun', 150, 'variable'),
    ],
    3000,
  );
  expect(result.viable).toBe(false);
  expect(result.categories.find((c) => c.id === 'food')?.budget).toBe(318.75);
  expect(result.categories.find((c) => c.id === 'fun')?.budget).toBe(106.25);
  expect(result.categories.find((c) => c.id === 'saving')?.budget).toBe(75);
  expect(planTotal(result.categories)).toBe(3000);
});
