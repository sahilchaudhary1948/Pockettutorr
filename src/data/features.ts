import {Bot,NotebookPen,Trophy,FileCheck2,CalendarDays,ListTree,Layers,GraduationCap,RotateCcw,TrendingUp,Library,Mic} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
export interface Feature{id:string;title:string;desc:string;icon:LucideIcon;live:boolean}
export const FEATURES:Feature[]=[
{id:'assistant',title:'AI Study Assistant',desc:'Doubt solving and explanations.',icon:Bot,live:true},
{id:'notes',title:'Smart Notes',desc:'Organised notes for every subject.',icon:NotebookPen,live:true},
{id:'quiz',title:'Quiz Zone',desc:'Practice quizzes by topic.',icon:Trophy,live:true},
{id:'mock-tests',title:'Mock Tests',desc:'Timed full-length tests.',icon:FileCheck2,live:true},
{id:'planner',title:'Study Planner',desc:'Plan your study schedule.',icon:CalendarDays,live:false},
{id:'syllabus',title:'Smart Syllabus',desc:'Upload and track your syllabus.',icon:ListTree,live:true},
{id:'flashcards',title:'Flashcards',desc:'Memorise with spaced cards.',icon:Layers,live:true},
{id:'exam-prep',title:'Exam Preparation',desc:'Targeted exam readiness.',icon:GraduationCap,live:false},
{id:'revision',title:'Revision Center',desc:'Revise what you studied.',icon:RotateCcw,live:true},
{id:'progress',title:'Progress Tracker',desc:'See your learning progress.',icon:TrendingUp,live:true},
{id:'library',title:'Learning Library',desc:'Your study resources.',icon:Library,live:true},
{id:'voice',title:'Voice Tutor',desc:'Learn by speaking.',icon:Mic,live:false}];
