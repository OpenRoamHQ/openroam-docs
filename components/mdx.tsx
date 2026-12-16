import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { SdkClientTabs, SdkGuideTabs, SdkWebhookTabs } from './sdk-guide-tabs';
import {
  Award,
  Bot,
  BookOpen,
  Code2,
  Gift,
  Globe,
  Hotel,
  KeyRound,
  PackageCheck,
  Plane,
  Rocket,
  Smartphone,
  Tag,
  Webhook,
  Wifi,
  Zap,
} from 'lucide-react';
import type { MDXComponents } from 'mdx/types';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Accordion,
    Accordions,
    Card,
    Cards,
    Step,
    Steps,
    Tab,
    Tabs,
    SdkClientTabs,
    SdkGuideTabs,
    SdkWebhookTabs,
    // Icons for <Card icon={<Rocket />} />, used on the docs index.
    Award,
    Bot,
    BookOpen,
    Code2,
    Gift,
    Globe,
    Hotel,
    KeyRound,
    PackageCheck,
    Plane,
    Rocket,
    Smartphone,
    Tag,
    Webhook,
    Wifi,
    Zap,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
