//! Browser-approved CLI enrollment. No GitHub credentials are read or saved.
use anyhow::{Context, Result, bail};
use reqwest::{Url, blocking::Client, redirect::Policy};
use serde::Deserialize;
use std::{
    io::{self, Write},
    thread,
    time::{Duration, Instant},
};

pub fn portal_url(value: &str) -> Result<Url> {
    let url = Url::parse(value).context("invalid portal URL")?;
    if !(url.scheme() == "https"
        || (url.scheme() == "http" && matches!(url.host_str(), Some("localhost" | "127.0.0.1"))))
        || !url.username().is_empty()
        || url.password().is_some()
        || url.query().is_some()
        || url.fragment().is_some()
        || url.path() != "/"
    {
        bail!("portal must be an HTTPS origin (HTTP is allowed only on localhost or 127.0.0.1)");
    }
    Ok(url)
}
#[derive(Deserialize)]
struct Start {
    device_token: String,
    user_code: String,
    verification_uri: String,
    expires_in: u64,
    interval: u64,
}
#[derive(Deserialize)]
struct Poll {
    status: String,
    name: Option<String>,
    github_login: Option<String>,
}

pub fn run(value: &str) -> Result<()> {
    let portal = portal_url(value)?;
    let client = Client::builder()
        .timeout(Duration::from_secs(15))
        .redirect(Policy::none())
        .build()?;
    let response = client
        .post(portal.join("api/cli/start")?)
        .send()
        .context("could not reach the builder portal")?;
    if !response.status().is_success() {
        bail!(
            "portal could not start connection (HTTP {})",
            response.status()
        );
    }
    let start: Start = response.json().context("invalid connection response")?;
    let verification = Url::parse(&start.verification_uri)?;
    if verification.origin() != portal.origin()
        || verification.path() != "/connect"
        || !verification.username().is_empty()
        || verification.password().is_some()
        || start.user_code.len() != 8
        || !start.user_code.bytes().all(|c| c.is_ascii_hexdigit())
        || start.device_token.len() != 64
        || !start.device_token.bytes().all(|c| c.is_ascii_hexdigit())
    {
        bail!("portal returned an invalid verification request");
    }
    println!(
        "Open this URL in your browser:\n{}\n\nConfirm this code: {}\nSign in or create an account, connect GitHub, then approve this CLI.",
        verification, start.user_code
    );
    io::stdout().flush()?;
    let deadline = Instant::now() + Duration::from_secs(start.expires_in.clamp(1, 600));
    let interval = Duration::from_secs(start.interval.clamp(1, 5));
    while Instant::now() < deadline {
        let response = client
            .post(portal.join("api/cli/poll")?)
            .json(
                &[("device_token", &start.device_token)]
                    .into_iter()
                    .collect::<std::collections::BTreeMap<_, _>>(),
            )
            .send()
            .context("connection interrupted; rerun sgbc connect")?;
        if !response.status().is_success() {
            bail!(
                "connection expired or rejected (HTTP {}); rerun sgbc connect",
                response.status()
            );
        }
        let poll: Poll = response.json().context("invalid connection status")?;
        match poll.status.as_str() {
            "connected" => {
                println!(
                    "Connected builder {:?} with GitHub {:?}.\nOpen {}portal to view your workspace.",
                    poll.name.unwrap_or_default(),
                    poll.github_login.unwrap_or_default(),
                    portal
                );
                return Ok(());
            }
            "pending" => {
                thread::sleep(interval.min(deadline.saturating_duration_since(Instant::now())))
            }
            _ => bail!("portal returned an unknown connection status"),
        }
    }
    bail!("connection timed out; rerun sgbc connect to get a new code")
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn requires_secure_origin_without_credentials_or_paths() {
        for url in [
            "http://example.com",
            "https://user:pass@example.com",
            "https://example.com/path",
            "https://example.com?token=x",
            "file:///tmp/portal",
        ] {
            assert!(portal_url(url).is_err(), "{url}");
        }
        for url in [
            "https://cloud.example.com",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ] {
            assert!(portal_url(url).is_ok(), "{url}");
        }
    }
}
