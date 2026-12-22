class Shipgate < Formula
  desc "Local-first verification gate for AI-built projects"
  homepage "https://github.com/AVANT-ICONIC/shipgate-cli"
  url "https://github.com/AVANT-ICONIC/shipgate-cli/releases/download/v0.1.3/shipgate-cli-0.1.3.tgz"
  sha256 "REPLACE_WITH_ACTUAL_SHA256"
  license "AGPL-3.0-or-later"

  depends_on "node"

  def install
    system "npm", "install", "-g", "--prefix", libexec, url
    bin.install_symlink Dir["#{libexec}/bin/*"]
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/shipgate --version")
  end
end