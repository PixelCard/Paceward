import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildOrderQuery,
  getAvailableOrderActions,
} from './orderManagement.logic.js';

test('buildOrderQuery removes empty filter values and preserves paging defaults', () => {
  const result = buildOrderQuery({
    page: 1,
    pageSize: 10,
    from: '',
    to: '2026-07-22',
    orderStatus: '',
    customerId: '15',
  });

  assert.deepEqual(result, {
    page: 1,
    pageSize: 10,
    to: '2026-07-22',
    customerId: 15,
  });
});

test('getAvailableOrderActions returns approval action for pending orders', () => {
  const result = getAvailableOrderActions(1);

  assert.deepEqual(result, [{ label: 'Duyệt đơn', nextStatus: 2 }]);
});

test('getAvailableOrderActions returns delivery completion and failure for in-delivery orders', () => {
  const result = getAvailableOrderActions(3);

  assert.deepEqual(result, [
    { label: 'Giao thành công', nextStatus: 4 },
    { label: 'Giao thất bại', nextStatus: 6, tone: 'warning' },
  ]);
});

test('getAvailableOrderActions returns no actions for terminal statuses', () => {
  assert.deepEqual(getAvailableOrderActions(4), []);
  assert.deepEqual(getAvailableOrderActions(5), []);
  assert.deepEqual(getAvailableOrderActions(6), []);
});
