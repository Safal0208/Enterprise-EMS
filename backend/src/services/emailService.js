const nodemailer = require("nodemailer");

class EmailService {
    constructor() {
        this.transporter = null;
        this.initTransporter();
    }

    async initTransporter() {
        // If SMTP settings are specified, use them. Otherwise, print to logs/fallback
        if (process.env.SMTP_HOST && process.env.SMTP_USER) {
            this.transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: parseInt(process.env.SMTP_PORT || "587"),
                secure: process.env.SMTP_SECURE === "true",
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS,
                },
            });
        } else {
            // Dry-run logger transporter
            this.transporter = {
                sendMail: async (mailOptions) => {
                    console.log(`[EMAIL DRY-RUN] Sending email:
To: ${mailOptions.to}
Subject: ${mailOptions.subject}
Body: ${mailOptions.text || mailOptions.html}
---------------------------------------------`);
                    return { messageId: "dry-run-id-" + Date.now() };
                }
            };
        }
    }

    async sendEmail({ to, subject, text, html }) {
        if (!this.transporter) {
            await this.initTransporter();
        }
        try {
            const info = await this.transporter.sendMail({
                from: process.env.SMTP_FROM || '"EAMS System" <noreply@enterprise-eams.com>',
                to,
                subject,
                text,
                html,
            });
            return info;
        } catch (error) {
            console.error("Nodemailer error:", error.message);
            throw error;
        }
    }

    async sendWelcomeEmail(to, employeeName) {
        return await this.sendEmail({
            to,
            subject: "Welcome to the Enterprise EAMS Portal!",
            text: `Hello ${employeeName},\n\nWelcome to EAMS. Your profile has been successfully set up on the Employee Asset Management System. You can now log in using your enterprise credentials.\n\nBest Regards,\nHR Team`,
            html: `<div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2>Welcome to EAMS, ${employeeName}!</h2>
                <p>Your profile has been successfully set up on the Employee Asset Management System portal.</p>
                <p>You can now sign in to your dashboard to manage your credentials, request leave, and view allocated assets.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                <p style="font-size: 0.8em; color: #777;">This is an automated message. Please do not reply directly.</p>
            </div>`
        });
    }

    async sendLeaveStatusEmail(to, employeeName, leaveType, status, comments = "") {
        const statusColor = status.toLowerCase() === "approved" ? "#10B981" : "#EF4444";
        return await this.sendEmail({
            to,
            subject: `Leave Application Status: ${status}`,
            text: `Hello ${employeeName},\n\nYour leave application for ${leaveType} has been ${status}.\n${comments ? `Approver comments: ${comments}\n` : ""}\nBest Regards,\nManagement Team`,
            html: `<div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2>Leave Application Update</h2>
                <p>Hello <strong>${employeeName}</strong>,</p>
                <p>Your request for <strong>${leaveType}</strong> has been updated to:</p>
                <div style="display: inline-block; padding: 10px 20px; background-color: ${statusColor}; color: white; font-weight: bold; border-radius: 5px; margin: 10px 0;">
                    ${status.toUpperCase()}
                </div>
                ${comments ? `<p><strong>Approver Remarks:</strong> ${comments}</p>` : ""}
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                <p style="font-size: 0.8em; color: #777;">EAMS Leave Management Module</p>
            </div>`
        });
    }

    async sendAssetAssignmentEmail(to, employeeName, assetName, serialNumber) {
        return await this.sendEmail({
            to,
            subject: "New Asset Assigned to You",
            text: `Hello ${employeeName},\n\nA new asset has been assigned to you:\nAsset Name: ${assetName}\nSerial Number: ${serialNumber}\n\nPlease inspect the asset and report any discrepancies.\n\nBest Regards,\nIT Inventory Operations`,
            html: `<div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2>Asset Allocated</h2>
                <p>Hello <strong>${employeeName}</strong>,</p>
                <p>The following asset has been assigned to your inventory profile:</p>
                <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
                    <tr style="background-color: #f8f8f8;">
                        <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Asset Item</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${assetName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Serial Number</td>
                        <td style="padding: 10px; border: 1px solid #ddd;"><code>${serialNumber}</code></td>
                    </tr>
                </table>
                <p>Please log in to your dashboard to confirm receipt of the physical asset.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                <p style="font-size: 0.8em; color: #777;">EAMS IT Inventory Support</p>
            </div>`
        });
    }
}

module.exports = new EmailService();
