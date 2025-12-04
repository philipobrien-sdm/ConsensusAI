import { AppState, ParsedComment, StakeholderProfile } from '../types';

export const DEMO_MAIN_DOC_CONTENT = `CITY CENTER PEDESTRIANIZATION INITIATIVE
DRAFT POLICY DOCUMENT V2.1

1. EXECUTIVE SUMMARY
This policy proposes the transformation of the downtown core (specifically Main St. between 1st Ave and 5th Ave) into a pedestrian-priority zone. The goal is to enhance urban livability, reduce carbon emissions, and foster a vibrant local economy.

2. IMPLEMENTATION STRATEGY

2.1 Vehicle Restriction Protocols
Effective June 1st, 2024, all private motorized vehicles will be prohibited from entering the designated zone between the hours of 8:00 AM and 6:00 PM, Monday through Sunday.

2.2 Commercial Delivery Windows
To support local commerce, delivery vehicles will be granted access during restricted hours, but strictly limited to the window of 6:00 AM to 9:00 AM daily. No exceptions will be made for mid-day restocking to ensure pedestrian safety during peak hours.

2.3 Public Transit Adjustments
Current bus routes traversing Main St. (Routes 4, 12, and 42) will be permanently rerouted to the parallel arterial roads (Oak St. and Elm St.). The existing bus shelters on Main St. will be repurposed as community parklets and bike storage facilities.

2.4 Infrastructure & Accessibility
Retractable bollards will be installed at all intersections. Patios may be extended by food and beverage establishments onto the sidewalk, provided they maintain a continuous 2-meter clearance path for accessibility compliance.

3. EXPECTED OUTCOMES
- A projected 15% reduction in local NO2 emissions.
- An estimated 20% increase in retail footfall within 6 months.
- Improved safety metrics for pedestrians and cyclists.
`;

export const DEMO_STAKEHOLDERS: StakeholderProfile[] = [
    {
        id: 'sh-1',
        name: 'Downtown Business Association (DBA)',
        role: 'Commercial Interest Group',
        priorities: ['Revenue Growth', 'Customer Access', 'Operational Logistics'],
        concerns: ['Loss of drive-by traffic', 'Inflexible delivery windows', 'Parking availability for staff']
    },
    {
        id: 'sh-2',
        name: 'City Transit Authority',
        role: 'Public Transport Provider',
        priorities: ['Schedule Efficiency', 'Route Coverage', 'Passenger Safety'],
        concerns: ['Congestion on detour routes (Oak/Elm St)', 'Cost of moving infrastructure', 'Service delays']
    },
    {
        id: 'sh-3',
        name: 'Green City Coalition',
        role: 'Environmental Advocacy',
        priorities: ['Carbon Reduction', 'Pedestrian Safety', 'Urban Greening'],
        concerns: ['Policy is too lenient on delivery trucks', 'Timeline is too slow']
    },
    {
        id: 'sh-4',
        name: 'Local Residents Group',
        role: 'Community Representation',
        priorities: ['Noise Reduction', 'Safety', 'Property Value'],
        concerns: ['Traffic spilling into residential side streets', 'Noise from extended patios']
    }
];

export const DEMO_COMMENTS: ParsedComment[] = [
    {
        id: 'demo-c1',
        quote: "No exceptions will be made for mid-day restocking",
        comment: "This is completely unworkable for restaurants. We rely on fresh produce deliveries around 11 AM before the lunch rush. We need a 30-minute window at noon.",
        author: "Downtown Business Association (DBA)",
        priority: "High"
    },
    {
        id: 'demo-c2',
        quote: "Routes 4, 12, and 42) will be permanently rerouted to the parallel arterial roads",
        comment: "Oak St. is already at capacity during rush hour. Rerouting here will cause 15-20 minute delays for commuters unless we get a dedicated bus lane.",
        author: "City Transit Authority",
        priority: "High"
    },
    {
        id: 'demo-c3',
        quote: "projected 15% reduction in local NO2 emissions",
        comment: "This target is too conservative. If we ban delivery trucks entirely during the day, we could hit 25%.",
        author: "Green City Coalition",
        priority: "Medium"
    },
    {
        id: 'demo-c4',
        quote: "Patios may be extended by food and beverage establishments",
        comment: "We are worried about the noise levels late at night if these patios are expanded right under our apartments.",
        author: "Local Residents Group",
        priority: "Medium"
    }
];

export const loadDemoData = (): Partial<AppState> => {
    return {
        mainDoc: {
            name: "Downtown_Pedestrian_Policy_Draft_v2.docx",
            content: DEMO_MAIN_DOC_CONTENT,
            type: 'main'
        },
        commentsDoc: {
            name: "Stakeholder_Feedback_Log.xlsx",
            content: JSON.stringify(DEMO_COMMENTS),
            type: 'comments'
        },
        prioritiesDoc: {
            name: "City_Strategic_Plan_2025.docx",
            content: "Strategic Priority 1: Sustainability. Goal: Net zero by 2030. \nStrategic Priority 2: Economic Vitality. Support local businesses.",
            type: 'priorities'
        },
        stakeholders: DEMO_STAKEHOLDERS,
        selectedText: '',
        activeComment: null,
        result: null,
        history: []
    };
};
