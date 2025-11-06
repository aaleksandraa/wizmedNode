import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface AppointmentEmailRequest {
  type: 'booked' | 'cancelled' | 'rescheduled' | 'confirmed';
  patientEmail?: string;
  patientName: string;
  doctorEmail?: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  service: string;
  oldDate?: string;
  oldTime?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      type, 
      patientEmail, 
      patientName, 
      doctorEmail, 
      doctorName, 
      appointmentDate, 
      appointmentTime, 
      service,
      oldDate,
      oldTime
    }: AppointmentEmailRequest = await req.json();

    const emails = [];

    // Send email to patient
    if (patientEmail) {
      let patientSubject = '';
      let patientHtml = '';

      switch (type) {
        case 'booked':
          patientSubject = `Potvrda termina - ${doctorName}`;
          patientHtml = `
            <h2>Potvrda zakazanog termina</h2>
            <p>Poštovani/a ${patientName},</p>
            <p>Vaš termin je uspješno zakazan.</p>
            <h3>Detalji termina:</h3>
            <ul>
              <li><strong>Doktor:</strong> ${doctorName}</li>
              <li><strong>Usluga:</strong> ${service}</li>
              <li><strong>Datum:</strong> ${appointmentDate}</li>
              <li><strong>Vrijeme:</strong> ${appointmentTime}</li>
            </ul>
            <p>Molimo vas da dođete 10 minuta prije zakazanog termina.</p>
            <p>Srdačan pozdrav,<br>MedBooking Tim</p>
          `;
          break;

        case 'cancelled':
          patientSubject = `Otkazivanje termina - ${doctorName}`;
          patientHtml = `
            <h2>Otkazivanje termina</h2>
            <p>Poštovani/a ${patientName},</p>
            <p>Vaš termin je uspješno otkazan.</p>
            <h3>Detalji otkazanog termina:</h3>
            <ul>
              <li><strong>Doktor:</strong> ${doctorName}</li>
              <li><strong>Usluga:</strong> ${service}</li>
              <li><strong>Datum:</strong> ${appointmentDate}</li>
              <li><strong>Vrijeme:</strong> ${appointmentTime}</li>
            </ul>
            <p>Nadamo se da ćete ponovo zakazati termin u budućnosti.</p>
            <p>Srdačan pozdrav,<br>MedBooking Tim</p>
          `;
          break;

        case 'rescheduled':
          patientSubject = `Promjena termina - ${doctorName}`;
          patientHtml = `
            <h2>Promjena termina</h2>
            <p>Poštovani/a ${patientName},</p>
            <p>Vaš termin je uspješno promijenjen.</p>
            <h3>Stari termin:</h3>
            <ul>
              <li><strong>Datum:</strong> ${oldDate}</li>
              <li><strong>Vrijeme:</strong> ${oldTime}</li>
            </ul>
            <h3>Novi termin:</h3>
            <ul>
              <li><strong>Doktor:</strong> ${doctorName}</li>
              <li><strong>Usluga:</strong> ${service}</li>
              <li><strong>Datum:</strong> ${appointmentDate}</li>
              <li><strong>Vrijeme:</strong> ${appointmentTime}</li>
            </ul>
            <p>Molimo vas da dođete 10 minuta prije zakazanog termina.</p>
            <p>Srdačan pozdrav,<br>MedBooking Tim</p>
          `;
          break;

        case 'confirmed':
          patientSubject = `Potvrda termina - ${doctorName}`;
          patientHtml = `
            <h2>Termin potvrđen</h2>
            <p>Poštovani/a ${patientName},</p>
            <p>Vaš termin je potvrđen od strane doktora.</p>
            <h3>Detalji termina:</h3>
            <ul>
              <li><strong>Doktor:</strong> ${doctorName}</li>
              <li><strong>Usluga:</strong> ${service}</li>
              <li><strong>Datum:</strong> ${appointmentDate}</li>
              <li><strong>Vrijeme:</strong> ${appointmentTime}</li>
            </ul>
            <p>Molimo vas da dođete 10 minuta prije zakazanog termina.</p>
            <p>Srdačan pozdrav,<br>MedBooking Tim</p>
          `;
          break;
      }

      emails.push(
        resend.emails.send({
          from: "MedBooking <onboarding@resend.dev>",
          to: [patientEmail],
          subject: patientSubject,
          html: patientHtml,
        })
      );
    }

    // Send email to doctor
    if (doctorEmail) {
      let doctorSubject = '';
      let doctorHtml = '';

      switch (type) {
        case 'booked':
          doctorSubject = `Novi termin zakazan - ${patientName}`;
          doctorHtml = `
            <h2>Novi termin</h2>
            <p>Poštovani/a dr ${doctorName},</p>
            <p>Novi termin je zakazan.</p>
            <h3>Detalji termina:</h3>
            <ul>
              <li><strong>Pacijent:</strong> ${patientName}</li>
              <li><strong>Usluga:</strong> ${service}</li>
              <li><strong>Datum:</strong> ${appointmentDate}</li>
              <li><strong>Vrijeme:</strong> ${appointmentTime}</li>
            </ul>
            <p>Srdačan pozdrav,<br>MedBooking Tim</p>
          `;
          break;

        case 'cancelled':
          doctorSubject = `Termin otkazan - ${patientName}`;
          doctorHtml = `
            <h2>Otkazivanje termina</h2>
            <p>Poštovani/a dr ${doctorName},</p>
            <p>Pacijent je otkazao termin.</p>
            <h3>Detalji otkazanog termina:</h3>
            <ul>
              <li><strong>Pacijent:</strong> ${patientName}</li>
              <li><strong>Usluga:</strong> ${service}</li>
              <li><strong>Datum:</strong> ${appointmentDate}</li>
              <li><strong>Vrijeme:</strong> ${appointmentTime}</li>
            </ul>
            <p>Srdačan pozdrav,<br>MedBooking Tim</p>
          `;
          break;

        case 'rescheduled':
          doctorSubject = `Termin promijenjen - ${patientName}`;
          doctorHtml = `
            <h2>Promjena termina</h2>
            <p>Poštovani/a dr ${doctorName},</p>
            <p>Pacijent je promijenio termin.</p>
            <h3>Stari termin:</h3>
            <ul>
              <li><strong>Datum:</strong> ${oldDate}</li>
              <li><strong>Vrijeme:</strong> ${oldTime}</li>
            </ul>
            <h3>Novi termin:</h3>
            <ul>
              <li><strong>Pacijent:</strong> ${patientName}</li>
              <li><strong>Usluga:</strong> ${service}</li>
              <li><strong>Datum:</strong> ${appointmentDate}</li>
              <li><strong>Vrijeme:</strong> ${appointmentTime}</li>
            </ul>
            <p>Srdačan pozdrav,<br>MedBooking Tim</p>
          `;
          break;
      }

      emails.push(
        resend.emails.send({
          from: "MedBooking <onboarding@resend.dev>",
          to: [doctorEmail],
          subject: doctorSubject,
          html: doctorHtml,
        })
      );
    }

    // Send all emails
    const results = await Promise.all(emails);

    console.log("Emails sent successfully:", results);

    return new Response(JSON.stringify({ success: true, results }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-appointment-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
