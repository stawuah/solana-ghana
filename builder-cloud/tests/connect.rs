use std::{
    io::{Read, Write},
    net::TcpListener,
    process::Command,
    thread,
};

#[test]
fn cli_pairs_with_portal_without_printing_device_secret() {
    let server = TcpListener::bind("127.0.0.1:0").unwrap();
    let origin = format!("http://{}", server.local_addr().unwrap());
    let expected = origin.clone();
    let worker = thread::spawn(move || {
        for step in 0..2 {
            let (mut stream, _) = server.accept().unwrap();
            stream
                .set_read_timeout(Some(std::time::Duration::from_secs(10)))
                .unwrap();
            let mut request = Vec::new();
            let mut byte = [0];
            while !request.ends_with(b"\r\n\r\n") {
                stream.read_exact(&mut byte).unwrap();
                request.push(byte[0]);
            }
            let headers = String::from_utf8(request).unwrap();
            let length = headers
                .lines()
                .find_map(|line| {
                    line.to_ascii_lowercase()
                        .strip_prefix("content-length: ")
                        .and_then(|v| v.parse::<usize>().ok())
                })
                .unwrap_or(0);
            let mut body = vec![0; length];
            stream.read_exact(&mut body).unwrap();
            let response = if step == 0 {
                assert!(headers.starts_with("POST /api/cli/start "));
                format!(
                    r#"{{"device_token":"{}","user_code":"ABCDEF12","verification_uri":"{}/connect?code=ABCDEF12","expires_in":10,"interval":1}}"#,
                    "a".repeat(64),
                    expected
                )
            } else {
                assert!(headers.starts_with("POST /api/cli/poll "));
                assert!(String::from_utf8(body).unwrap().contains(&"a".repeat(64)));
                r#"{"status":"connected","name":"Akosua","github_login":"akosua-builds"}"#.into()
            };
            write!(stream,"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",response.len(),response).unwrap();
        }
    });
    let result = Command::new(env!("CARGO_BIN_EXE_sgbc"))
        .args(["connect", "--portal", &origin])
        .env_remove("HTTP_PROXY")
        .env_remove("HTTPS_PROXY")
        .env_remove("ALL_PROXY")
        .output()
        .unwrap();
    worker.join().unwrap();
    assert!(
        result.status.success(),
        "{}",
        String::from_utf8_lossy(&result.stderr)
    );
    let stdout = String::from_utf8(result.stdout).unwrap();
    assert!(stdout.contains("akosua-builds"));
    assert!(stdout.contains("ABCDEF12"));
    assert!(!stdout.contains(&"a".repeat(64)));
}
