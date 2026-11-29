declare module 'lucide-react' {
  import * as React from 'react';
  export interface LucideProps extends React.SVGProps<SVGSVGElement> {
    size?: string | number;
    color?: string;
    strokeWidth?: string | number;
    className?: string;
  }
  export type Icon = React.FC<LucideProps>;
  export const Microscope: Icon;
  export const ShieldAlert: Icon;
  export const Sparkles: Icon;
  export const AlertOctagon: Icon;
  export const Search: Icon;
  export const Sliders: Icon;
  export const ShieldCheck: Icon;
  export const Play: Icon;
  export const Terminal: Icon;
  export const CheckCircle2: Icon;
  export const Circle: Icon;
  export const AlertCircle: Icon;
  export const CheckSquare: Icon;
  export const Square: Icon;
  export const ArrowRight: Icon;
  export const ExternalLink: Icon;
  export const BookOpen: Icon;
  export const FileText: Icon;
  export const Award: Icon;
  export const Table: Icon;
  export const Layers: Icon;
  export const Target: Icon;
  export const Quote: Icon;
  export const Bookmark: Icon;
  export const Lightbulb: Icon;
  export const FlaskConical: Icon;
  export const BarChart3: Icon;
  export const Database: Icon;
  export const Download: Icon;
  export const FileJson: Icon;
  export const Check: Icon;
  export const History: Icon;
  const icons: { [key: string]: Icon };
  export default icons;
}
