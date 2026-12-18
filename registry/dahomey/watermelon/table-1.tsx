/**
 * Tableau avec total, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/dahomey/table';

import { Clock as FaClock, CircleX as FaTimesCircle, ShoppingCart as FaShoppingCart } from "lucide-react";
import { Rosette as FaCheckCircle } from "./kit/rosette";

const orders = [
  {
    id: 'ORD-1001',
    customer: 'Aarav Sharma',
    status: 'Delivered',
    amount: '₹1,200',
    icon: <FaCheckCircle size="1em" className="text-brand-3" />,
  },
  {
    id: 'ORD-1002',
    customer: 'Priya Verma',
    status: 'Processing',
    amount: '₹850',
    icon: <FaClock size="1em" className="text-primary" />,
  },
  {
    id: 'ORD-1003',
    customer: 'Rohan Mehta',
    status: 'Cancelled',
    amount: '₹640',
    icon: <FaTimesCircle size="1em" className="text-destructive" />,
  },
  {
    id: 'ORD-1004',
    customer: 'Sneha Kapoor',
    status: 'Delivered',
    amount: '₹2,300',
    icon: <FaCheckCircle size="1em" className="text-brand-3" />,
  },
  {
    id: 'ORD-1005',
    customer: 'Karan Malhotra',
    status: 'Processing',
    amount: '₹1,120',
    icon: <FaClock size="1em" className="text-primary" />,
  },
  {
    id: 'ORD-1006',
    customer: 'Neha Gupta',
    status: 'Delivered',
    amount: '₹980',
    icon: <FaCheckCircle size="1em" className="text-brand-3" />,
  },
];

const Table1 = () => {
  return (
    <div className="w-full">
      <div className="overflow-hidden">
        <Table className="overflow-x-scroll">
          <TableHeader>
            <TableRow>
              <TableHead className="w-25">Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="flex items-center gap-2 font-medium">
                  <FaShoppingCart size="1em" className="text-primary" />
                  {order.id}
                </TableCell>

                <TableCell>{order.customer}</TableCell>

                <TableCell>
                  <div className="flex items-center gap-2">
                    {order.icon}
                    <span>{order.status}</span>
                  </div>
                </TableCell>

                <TableCell className="text-right font-medium">
                  {order.amount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>

          <TableFooter>
            <TableRow>
              <TableCell colSpan={3}>Total Revenue</TableCell>
              <TableCell className="text-right font-semibold">₹7,090</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
      <p className="text-muted-foreground mt-4 text-center text-sm">
        Recent orders table
      </p>
    </div>
  );
};

export default Table1;
