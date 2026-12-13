export interface ParticipantInput { name: string; paidPaise?: number }
export interface ItemInput { name: string; unitPricePaise: number; quantity: number; participantIndexes: number[]; category?: string }
export interface CalculatedPerson extends ParticipantInput { subtotalPaise: number; taxPaise: number; discountPaise: number; chargePaise: number; amountOwedPaise: number }
export interface BillCalculation { people: CalculatedPerson[]; itemTotalPaise: number; subtotalPaise: number; taxPaise: number; discountPaise: number; chargePaise: number; grandTotalPaise: number }
export function toPaise(value: unknown): number
export function formatINR(paise: number): string
export function splitInteger(total: number, weights: number[]): number[]
export function calculateBill(input: { participants: ParticipantInput[]; items: ItemInput[]; taxPaise?: number; discountPaise?: number; chargePaise?: number }): BillCalculation
export function suggestSettlements(people: Array<{ amountOwedPaise: number; paidPaise: number }>): Array<{ from: number; to: number; amountPaise: number }>
