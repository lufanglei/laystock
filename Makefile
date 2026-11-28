.PHONY: help install dev build bundle dmg check test clean

help:
	@echo "Laystock desktop foundation"
	@echo "  make install  install JS + Rust dependencies"
	@echo "  make dev      run the Tauri app in development mode"
	@echo "  make build    typecheck + build the frontend bundle"
	@echo "  make bundle   build the native installer (.app / .dmg on macOS)"
	@echo "  make dmg      repack the built .app into a HFS+ drag-install .dmg"
	@echo "  make check    typecheck + cargo check"
	@echo "  make test     frontend unit tests + Rust unit tests"

install:
	npm install
	cargo fetch --manifest-path src-tauri/Cargo.toml

dev:
	npm run dev:tauri

build:
	npm run build

bundle:
	npm run tauri -- build

# 直接把已构建的 .app 打成标准拖拽安装盘。
# 当 tauri build 的 bundle_dmg.sh 因环境限制（如沙箱禁止挂载卷）失败时使用。
dmg:
	@set -e; \
	APP=target/release/bundle/macos/Laystock.app; \
	[ -d "$$APP" ] || { echo "缺少 $$APP，请先执行 make bundle"; exit 1; }; \
	STAGE=$$(mktemp -d); \
	trap 'rm -rf "$$STAGE"' EXIT; \
	ditto "$$APP" "$$STAGE/Laystock.app"; \
	ln -s /Applications "$$STAGE/Applications"; \
	mkdir -p target/release/bundle/dmg; \
	hdiutil create -volname Laystock -srcfolder "$$STAGE" -fs HFS+ -ov -format UDZO target/release/bundle/dmg/Laystock_0.1.0_x64.dmg

check:
	npm run typecheck
	cargo check --manifest-path src-tauri/Cargo.toml

test:
	npm test
	cargo test --manifest-path src-tauri/Cargo.toml

clean:
	rm -rf dist target
