
"use client";

import React, { useMemo } from 'react';
import type { University } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { PlannerInputs } from '@/app/dashboard/financial-planner/page';

type CollegeFinancePlannerProps = {
    university: University;
    inputs: PlannerInputs;
};

const costOfLivingMap = {
    Low: 10000,
    Medium: 15000,
    High: 20000,
};

const EXCHANGE_RATES = {
    USD: 83.5,
    CAD: 61.5,
    GBP: 106.0,
    AUD: 55.3,
    SGD: 61.7,
    INR: 1,
};

const INFLATION_RATE = 0.03; // 3% annual inflation

export function CollegeFinancePlanner({ university, inputs }: CollegeFinancePlannerProps) {
    const exchangeRate = EXCHANGE_RATES[university.currency];

    const calculations = useMemo(() => {
        const { gpa, incomeBracket, familyContribution, accommodation } = inputs;
        
        const localFamilyContribution = familyContribution / exchangeRate;

        // Annual Costs in local currency
        const baseTuition = university.baseTuition;
        const additionalFees = university.additionalAcademicFees;
        const totalTuitionAndFees = baseTuition + additionalFees;
        const accommodationCost = university.accommodation[accommodation];
        const livingCosts = costOfLivingMap[university.costOfLivingIndex];
        const healthInsurance = university.healthInsurance;
        
        let recurringAnnualCost = totalTuitionAndFees + accommodationCost + livingCosts + healthInsurance;

        // Financial Aid in local currency
        const needAidRange = university.financialAid.needBased[incomeBracket].split('-').map(p => parseInt(p.replace('%','')));
        const estimatedNeedAid = baseTuition * (needAidRange.reduce((a,b)=>a+b,0) / 2 / 100);

        let estimatedMeritAid = 0;
        const meritInfo = university.financialAid.meritScholarships;
        if (meritInfo && gpa >= meritInfo.minGpa) {
            estimatedMeritAid = meritInfo.avgAmount;
        }

        const totalAnnualAid = estimatedNeedAid + estimatedMeritAid;

        // Projections
        const yearlyProjections = [];
        let cumulativeNetCost = 0;

        for (let year = 1; year <= 4; year++) {
            const inflationMultiplier = Math.pow(1 + INFLATION_RATE, year - 1);
            const inflatedRecurringCost = recurringAnnualCost * inflationMultiplier;
            
            let yearCost = inflatedRecurringCost - totalAnnualAid;
            const netYearCost = Math.max(0, yearCost - localFamilyContribution);

            cumulativeNetCost += netYearCost;

            yearlyProjections.push({
                year,
                cost: yearCost, // local currency
                netCost: netYearCost // local currency
            });
        }
        
        const firstYearNetCost = yearlyProjections[0].netCost;
        const fourYearNetTotal = cumulativeNetCost;

        const getFinancialHealth = (netCost: number): 'Green' | 'Yellow' | 'Red' => {
             const annualNetInr = (netCost / 4);
             if (annualNetInr <= 500000) return 'Green';
             if (annualNetInr <= 1500000) return 'Yellow';
             return 'Red';
        };
        const financialHealth = getFinancialHealth(fourYearNetTotal);

        return {
            totalTuitionAndFees,
            accommodationCost,
            livingCosts,
            healthInsurance,
            estimatedNeedAid,
            estimatedMeritAid,
            firstYearNetCost,
            fourYearNetTotal,
            financialHealth
        };

    }, [university, inputs, exchangeRate]);

    const formatToInr = (localAmount: number) => {
        return `₹${Math.round(localAmount * exchangeRate).toLocaleString('en-IN')}`;
    }
    
    const formatToLocal = (localAmount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: university.currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(localAmount);
    }

    return (
        <Card className="flex flex-col">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="font-headline">{university.name}</CardTitle>
                        <CardDescription>{university.country} (1 {university.currency} ≈ ₹{exchangeRate})</CardDescription>
                    </div>
                     <Badge variant={calculations.financialHealth === 'Green' ? 'default' : calculations.financialHealth === 'Yellow' ? 'secondary' : 'destructive'}>
                        {calculations.financialHealth}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <h4 className="font-semibold text-sm mb-2 text-muted-foreground">Annual Cost Breakdown</h4>
                        <Table>
                            <TableBody>
                                <TableRow>
                                    <TableCell>Tuition & Fees</TableCell>
                                    <TableCell className="text-right font-medium">{formatToInr(calculations.totalTuitionAndFees)}</TableCell>
                                </TableRow>
                                 <TableRow>
                                    <TableCell>Accommodation</TableCell>
                                    <TableCell className="text-right font-medium">{formatToInr(calculations.accommodationCost)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell>Living Costs</TableCell>
                                    <TableCell className="text-right font-medium">{formatToInr(calculations.livingCosts)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell>Health Insurance</TableCell>
                                    <TableCell className="text-right font-medium">{formatToInr(calculations.healthInsurance)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                    <div>
                        <h4 className="font-semibold text-sm mb-2 text-muted-foreground">Financial Aid & Funding</h4>
                         <Table>
                            <TableBody>
                                <TableRow>
                                    <TableCell>Est. Need-Based Grant</TableCell>
                                    <TableCell className="text-right font-medium text-green-400">- {formatToInr(calculations.estimatedNeedAid)}</TableCell>
                                </TableRow>
                                 <TableRow>
                                    <TableCell>Est. Merit Scholarship</TableCell>
                                    <TableCell className="text-right font-medium text-green-400">- {formatToInr(calculations.estimatedMeritAid)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell>Family Contribution</TableCell>
                                    <TableCell className="text-right font-medium text-green-400">- {formatToInr(inputs.familyContribution)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 rounded-lg bg-muted/50 border">
                        <p className="text-sm text-muted-foreground">Est. 1st Year Net Cost</p>
                        <p className="text-2xl font-bold font-headline">{formatToInr(calculations.firstYearNetCost)}</p>
                        <p className="text-xs text-muted-foreground">({formatToLocal(calculations.firstYearNetCost)})</p>
                    </div>
                     <div className="text-center p-4 rounded-lg bg-muted/50 border">
                        <p className="text-sm text-muted-foreground">Est. 4-Year Net Total</p>
                        <p className="text-2xl font-bold font-headline">{formatToInr(calculations.fourYearNetTotal)}</p>
                        <p className="text-xs text-muted-foreground">({formatToLocal(calculations.fourYearNetTotal)})</p>
                    </div>
                 </div>
                 
            </CardContent>
             <CardFooter>
                 <p className="text-xs text-muted-foreground">
                    All costs are annual estimates. Projections include a {INFLATION_RATE * 100}% annual inflation rate. Final aid package may vary.
                </p>
            </CardFooter>
        </Card>
    );
}
