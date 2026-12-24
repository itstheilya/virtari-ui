import "../virtari/styles/index.css";
import { Section, Container, Stack, Cluster, Row, Col } from "../virtari/components/layout";
import { Heading, Text } from "../virtari/components/text";
import { Button } from "../virtari/components/button";
import { Badge } from "../virtari/components/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "../virtari/components/card";
import { Icon, IconCheck } from "../virtari/components/icons";
import "./PricingPage.css";

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "$0",
    description: "For individuals trying things out.",
    features: ["1 project", "Community support", "Basic analytics"],
    cta: "Start free",
    popular: false,
  },
  {
    id: "team",
    name: "Team",
    price: "$29",
    description: "For growing teams that ship every week.",
    features: ["Unlimited projects", "Priority support", "Advanced analytics", "Roles and permissions"],
    cta: "Start 14-day trial",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "$99",
    description: "For organizations with security needs.",
    features: ["Everything in Team", "SSO and audit log", "Dedicated manager"],
    cta: "Contact sales",
    popular: false,
  },
];

export function PricingPage() {
  return (
    <Section padding="xl" gutter="md" width="xl" gap="xl">
      <Container width="sm" gutter="none">
        <Stack gap="sm">
          <Heading level={1} size="8" align="center">
            Simple pricing for every team
          </Heading>
          <Text tone="muted" align="center" size="4">
            Start free, upgrade when you need more. Cancel any time.
          </Text>
        </Stack>
      </Container>

      <Row gap="lg" align="stretch">
        {plans.map((plan) => (
          <Col key={plan.id} span={12} spanLg={4} className="pricing-col">
            <Card
              variant={plan.popular ? "outline" : "surface"}
              className={plan.popular ? "pricing-card pricing-card--popular" : "pricing-card"}
            >
              <CardHeader>
                <Stack gap="xs">
                  <Cluster justify="between" align="center" gap="sm">
                    <CardTitle>{plan.name}</CardTitle>
                    {plan.popular && (
                      <Badge color="primary" variant="solid">
                        Most popular
                      </Badge>
                    )}
                  </Cluster>
                  <CardDescription>{plan.description}</CardDescription>
                </Stack>
              </CardHeader>
              <CardContent className="pricing-card__body">
                <Stack gap="md">
                  <Cluster gap="xs" align="baseline">
                    <Text as="span" size="8" weight="bold" leading="none">
                      {plan.price}
                    </Text>
                    <Text as="span" tone="muted">
                      per month
                    </Text>
                  </Cluster>
                  <Stack as="ul" gap="sm" aria-label={`${plan.name} features`}>
                    {plan.features.map((feature) => (
                      <li key={feature} className="pricing-feature">
                        <Icon icon={IconCheck} size="sm" color="success" />
                        <Text as="span">{feature}</Text>
                      </li>
                    ))}
                  </Stack>
                </Stack>
              </CardContent>
              <CardFooter>
                <Button
                  variant={plan.popular ? "solid" : "outline"}
                  className="pricing-card__action"
                >
                  {plan.cta}
                </Button>
              </CardFooter>
            </Card>
          </Col>
        ))}
      </Row>
    </Section>
  );
}
