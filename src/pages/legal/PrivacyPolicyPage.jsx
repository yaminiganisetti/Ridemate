import LegalLayout, { Section, Bullets, ContactLine } from './LegalLayout'

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="30 October 2026">
      <p>
        This policy explains what information RideMate collects when you use the website, why we
        collect it, and who can see it. RideMate is a web application that lets riders request
        bike, auto and car rides from drivers.
      </p>

      <Section title="1. Information we collect">
        <p><strong>Account information.</strong> When you sign up we collect your name, email
          address and your role (rider or driver). You can add a phone number in Settings. If you
          sign in with Google, we receive your name, email address and profile photo from Google.
          Passwords are handled by Firebase Authentication. We do not see or store your password.</p>
        <p><strong>Saved places.</strong> The labels and addresses you save on your dashboard.</p>
        <p><strong>Ride details.</strong> Pickup and destination, the coordinates of those places
          when available, vehicle type, distance, fare, whether the ride is shared, ride status and
          timestamps, and the rider and driver involved. Your name and phone number (if you added
          one) are attached to the request so the driver can identify you.</p>
        <p><strong>Location.</strong> If you allow it, your browser shares your device location
          when you use the location button or when the booking page opens without a pickup. We use
          it to fill in your pickup address. We do not track your location in the background.</p>
        <p><strong>Driver applications.</strong> Name, phone number, vehicle type, model and
          registration number, driving licence number, Aadhaar number, and a photo or scan of your
          driving licence, which is stored in Firebase Storage.</p>
        <p><strong>Messages and feedback.</strong> Chat messages between a rider and a driver for a
          ride, and the ratings and comments you submit.</p>
        <p><strong>Payment records.</strong> The method you choose (PhonePe, Google Pay, Paytm,
          card or net banking, or cash), the amount, the status and a reference. For UPI apps the
          payment happens inside your UPI app. For card or net banking the payment is processed by
          Razorpay, and we do not receive or store your card number.</p>
        <p><strong>Notifications.</strong> In-app notifications about your rides and, for drivers,
          your application.</p>
        <p><strong>Technical data.</strong> Our hosting and database providers may log technical
          information such as your IP address and browser type when you use the service.</p>
      </Section>

      <Section title="2. How we use your information">
        <Bullets items={[
          'To create and manage your account.',
          'To match riders with drivers and show the status of a ride.',
          'To calculate and display fares.',
          'To record payments and show your ride and payment history.',
          'To let riders and drivers message each other during a ride.',
          'To review and approve driver applications.',
          'To prevent misuse, resolve disputes and keep the service secure.',
          'To meet legal obligations.',
        ]} />
        <p>We do not sell your personal information and we do not show third-party advertising.</p>
      </Section>

      <Section title="3. Who can see your information">
        <p><strong>Other people in your ride.</strong> A rider sees the driver's name, vehicle and
          rating. A driver sees the rider's name, phone number (if provided), pickup and destination.</p>
        <p><strong>RideMate administrators.</strong> Administrators can view accounts, driver
          applications including the documents submitted, rides, payments and feedback in order to
          run and moderate the service.</p>
        <p><strong>Service providers.</strong></p>
        <Bullets items={[
          'Google Firebase provides sign-in, the database and file storage.',
          'Razorpay processes card and net banking payments if you choose that method.',
          'OpenStreetMap Nominatim, run by the OpenStreetMap Foundation, receives the text you type or your coordinates when you search for a place that is not in our built-in list of local places, or when you use the location button.',
        ]} />
        <p><strong>Legal reasons.</strong> We may disclose information if the law requires it or to
          protect the safety of people using the service.</p>
      </Section>

      <Section title="4. How long we keep it">
        <p>We keep your account information while your account exists. Ride, payment and feedback
          records are kept as long as needed to run the service, resolve disputes and meet legal and
          accounting obligations.</p>
      </Section>

      <Section title="5. Your choices">
        <Bullets items={[
          'You can change your name and phone number in Settings.',
          'You can remove saved places from your dashboard.',
          'You can withdraw location permission at any time in your browser settings.',
          'You can ask us for a copy of your information, to correct it, or to delete your account by contacting us below. We may need to keep some records where the law requires it.',
        ]} />
      </Section>

      <Section title="6. Security">
        <p>Data is stored with Firebase. Access is limited using Firebase Authentication and
          database security rules. No online service is completely secure, so we cannot guarantee
          absolute security.</p>
      </Section>

      <Section title="7. Age">
        <p>RideMate is intended for people aged 18 and over.</p>
      </Section>

      <Section title="8. Changes to this policy">
        <p>If we change this policy we will update the date at the top of this page.</p>
      </Section>

      <Section title="9. Contact">
        <p>For questions about this policy or to make a request about your information, contact us.</p>
        <ContactLine />
      </Section>
    </LegalLayout>
  )
}
