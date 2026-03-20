
"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ShieldCheck } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Badge } from '../ui/badge';

export function FinancialRiskHedgingCard({ baseCost, familyContribution }: { baseCost: number, familyContribution: number }) {
    const [scenario, setScenario] = useState('moderate');
    const [inflation, setInflation] = useState(3); // percent
    const [fxVolatility, setFxVolatility] = useState(5); // percent

    const formatToInr = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;
    
    useEffect(() => {
        if (scenario === 'conservative') { setInflation(1.5); setFxVolatility(2); }
        if (scenario === 'moderate') { setInflation(3); setFxVolatility(5); }
        if (scenario === 'aggressive') { setInflation(5); setFxVolatility(10); }
    }, [scenario]);

    const { riskAdjustedCost, bestCaseNetCost } = useMemo(() => {
        const worstCaseInflation = 1 + (inflation / 100);
        const worstCaseFx = 1 + (fxVolatility / 100);

        const totalCostWorstCase = (baseCost * worstCaseInflation) * worstCaseFx * 4;
        const worstCase = Math.max(0, totalCostWorstCase - (familyContribution * 4));
        
        const bestCase = Math.max(0, (baseCost * 4) - (familyContribution * 4));

        return { riskAdjustedCost: worstCase, bestCaseNetCost: bestCase };
    }, [baseCost, familyContribution, inflation, fxVolatility]);
    
     const financialStressIndex = useMemo(() => {
        if (familyContribution * 4 >= baseCost * 4) return 10;
        const totalProjectedCost = baseCost * 4;
        const shortfall = Math.max(0, riskAdjustedCost);
        const ratio = shortfall / totalProjectedCost;
        
        return Math.min(100, Math.round(ratio * 150));
    }, [riskAdjustedCost, baseCost, familyContribution]);

    const getStressBadge = (score: number) => {
        if (score > 60) return { variant: "destructive", text: "High" };
        if (score > 30) return { variant: "secondary", text: "Moderate" };
        return { variant: "default", text: "Low" };
    };
    const stressBadge = getStressBadge(financialStressIndex);


    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">Financial Risk Hedging Engine</CardTitle>
                </div>
                 <CardDescription>
                    Select a scenario or use the sliders to stress-test your financial plan against market volatility.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                     <Label>Scenario Modeling</Label>
                    <ToggleGroup type="single" className="w-full justify-start" value={scenario} onValueChange={(v) => { if(v) setScenario(v)}}>
                        <ToggleGroupItem value="conservative">Conservative</ToggleGroupItem>
                        <ToggleGroupItem value="moderate">Moderate</ToggleGroupItem>
                        <ToggleGroupItem value="aggressive">Aggressive</ToggleGroupItem>
                    </ToggleGroup>
                </div>
                <div>
                    <Label>Inflation Projection: {inflation}%</Label>
                    <Slider value={[inflation]} max={10} step={0.5} onValueChange={(v) => setInflation(v[0])} />
                </div>
                 <div>
                    <Label>FX Volatility Adjustment: {fxVolatility}%</Label>
                    <Slider value={[fxVolatility]} max={15} step={0.5} onValueChange={(v) => setFxVolatility(v[0])} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="p-3 rounded-lg bg-muted/50 border">
                        <p className="text-sm text-muted-foreground">Financial Stress Index</p>
                        <Badge variant={stressBadge.variant}>{stressBadge.text}</Badge>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50 border">
                        <p className="text-sm text-muted-foreground">Worst-Case Net Cost (4yr)</p>
                        <p className="text-xl font-bold font-headline">{formatToInr(riskAdjustedCost)}</p>
                    </div>
                     <div className="p-3 rounded-lg bg-muted/50 border">
                        <p className="text-sm text-muted-foreground">Best-Case Net Cost (4yr)</p>
                        <p className="text-xl font-bold font-headline text-green-600">{formatToInr(bestCaseNetCost)}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
