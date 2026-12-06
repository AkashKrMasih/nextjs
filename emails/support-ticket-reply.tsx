import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from '@react-email/components';

export function SupportTicketReplyEmail({
  customerName,
  ticketSubject,
  replyMessage,
  supportUrl,
}: {
  customerName: string;
  ticketSubject: string;
  replyMessage: string;
  supportUrl: string;
}) {
  return (
    <Html>
      <Head />
      <Preview>Support replied to your ticket: {ticketSubject}</Preview>
      <Body style={{ backgroundColor: '#fafaf9', fontFamily: 'sans-serif' }}>
        <Container style={{ margin: '40px auto', padding: '24px', backgroundColor: '#ffffff' }}>
          <Heading style={{ fontSize: '20px', color: '#1c1917' }}>Support update</Heading>
          <Text style={{ fontSize: '14px', color: '#44403c' }}>Hi {customerName},</Text>
          <Text style={{ fontSize: '14px', color: '#44403c' }}>
            We replied to your support ticket &quot;{ticketSubject}&quot;:
          </Text>
          <Text
            style={{
              fontSize: '14px',
              color: '#1c1917',
              whiteSpace: 'pre-wrap',
              borderLeft: '3px solid #166534',
              paddingLeft: '12px',
              marginTop: '16px',
            }}
          >
            {replyMessage}
          </Text>
          <Text style={{ fontSize: '14px', color: '#44403c', marginTop: '24px' }}>
            View your ticket and full conversation in your account:{' '}
            <Link href={supportUrl} style={{ color: '#166534' }}>
              Customer support
            </Link>
            .
          </Text>
        </Container>
      </Body>
    </Html>
  );
}