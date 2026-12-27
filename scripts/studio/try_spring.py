"""Open the temporary garden on loopback. The original game isn't packaged."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

SRC = (Path(__file__).resolve().parents[2] / "src").resolve()


class GardenFiles(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".glb": "model/gltf-binary"}

    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(SRC) or (path.is_dir() and path != SRC):
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_request(self, code="-", size="-"):
        if isinstance(code, int) and code >= 400:
            super().log_request(code, size)


def main():
    parser = ArgumentParser(description="枝上无花 · 偷春，本机临时试行")
    parser.add_argument("--no-open", action="store_true", help="只启动服务")
    args = parser.parse_args()
    if not (SRC / "index.html").is_file() or not (SRC / "game/ebb/spring-marten.glb").is_file():
        raise SystemExit("缺少项目文件。请保留脚本和 src 在原项目中的相对位置。")
    files = partial(GardenFiles, directory=str(SRC))
    with ThreadingHTTPServer(("127.0.0.1", 0), files) as server:
        url = f"http://127.0.0.1:{server.server_port}/?garden=1&spring=1&screen=1"
        print(f"\n  枝上无花 · 偷春\n\n  {url}\n", flush=True)
        print("  PC 横屏 · 载入后按 Enter 全屏进入，游戏中按 Alt + Enter 切换全屏。")
        print("  WASD 移动，V 望春，M 山图，E 交互，Esc 暂停。")
        print("  本次试行不写入主线存档。游玩时请保留此窗口，退出后按 Ctrl+C 关闭。", flush=True)
        if not args.no_open:
            webbrowser.open(url, new=2)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n  已结束本次试行。")


if __name__ == "__main__":
    main()
