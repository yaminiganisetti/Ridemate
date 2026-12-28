import LegalLayout, { Section, Bullets, ContactLine } from './LegalLayout'

export default function TermsPage() {
  return (
    <LegalLayout title="Terms and Conditions" updated="30 October 2026">
      <p>
        By creating an account or using RideMate you agree to these terms. If you do not agree,
        do not use the service. Please also read our Privacy Policy, which explains how we handle
        your information.
      </p>

      <Section title="1. What RideMate is">
        <p>RideMate is a platform where riders request rides and drivers choose to accept them.
          Drivers are independent. RideMate does not employ drivers and does not provide transport
          itself.</p>
      </Section>

      <Section title="2. Accounts">
        <Bullets items={[
          'You must be 18 or older to use RideMate.',
          'The information you give us must be accurate and kept up to date.',
          'You are responsible for keeping your login details secure and for activity on your account.',
          'An account is either a rider account or a driver account.',
        ]} />
      </Section>

      <Section title="3. Booking and fares">
        <p>The fare is a base fare plus a per-kilometre rate for the vehicle type you choose,
          subject to a minimum fare. Distance is measured in a straight line between the pickup and
          destination you select, so it can differ from the distance actually driven. The fare is
          shown before you confirm a booking.</p>
        <p>For autos and cars you can choose a shared ride. The fare is divided between the
          passengers and a 30% shared-ride surcharge applies to the divided amount. The fare shown
          at booking assumes two passengers. Shared rides are not available for bikes.</p>
      </Section>

      <Section title="4. Payments">
        <p>You are responsible for paying the fare for your ride. After a driver accepts you can
          choose PhonePe, Google Pay or Paytm (UPI), card or net banking (processed by Razorpay), or
          cash. Third-party payment providers have their own terms. RideMate records the payment
          method, amount and status.</p>
      </Section>

      <Section title="5. Cancellations">
        <p>You can cancel a ride request while we are still finding a driver. We may limit or
          suspend accounts that repeatedly request and cancel rides.</p>
      </Section>

      <Section title="6. Drivers">
        <Bullets items={[
          'To drive you must apply with accurate details, including a valid driving licence and your vehicle registration.',
          'An administrator reviews each application and may approve or reject it.',
          'Drivers are responsible for their vehicle, licence, insurance, taxes and for following traffic and transport laws.',
          'We may suspend or remove a driver account that breaks these terms or the law.',
        ]} />
      </Section>

      <Section title="7. Acceptable use">
        <p>You agree not to:</p>
        <Bullets items={[
          'give false information or use another person\'s account;',
          'harass, threaten or discriminate against other users, including in chat;',
          'use the service for anything unlawful;',
          'interfere with the service or try to access data that is not yours;',
          'create fake bookings or misuse ratings and feedback.',
        ]} />
      </Section>

      <Section title="8. Safety">
        <p>Check the driver's name and vehicle details shown in the app before you get in. In an
          emergency, contact the local emergency services first (112 in India).</p>
      </Section>

      <Section title="9. Suspension and ending your account">
        <p>We may suspend or end an account that breaks these terms. You can stop using RideMate at
          any time and contact us to ask for your account to be deleted.</p>
      </Section>

      <Section title="10. Availability">
        <p>We try to keep RideMate available but cannot promise it will always be uninterrupted or
          error free. Fares, distances and durations shown in the app are estimates.</p>
      </Section>

      <Section title="11. Liability">
        <p>To the extent the law allows, RideMate is not responsible for the conduct of drivers or
          riders, for delays, or for indirect or consequential losses. Nothing in these terms limits
          liability that cannot be limited under applicable law.</p>
      </Section>

      <Section title="12. Governing law">
        <p>These terms are governed by the laws of India, and the courts in India have jurisdiction.</p>
      </Section>

      <Section title="13. Changes">
        <p>If we change these terms we will update the date at the top of this page. Continuing to
          use RideMate after a change means you accept the updated terms.</p>
      </Section>

      <Section title="14. Contact">
        <p>For questions about these terms, contact us.</p>
        <ContactLine />
      </Section>
    </LegalLayout>
  )
}
