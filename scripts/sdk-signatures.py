"""Generate a small, offline declaration snapshot from the exact published SDK archive.

The extractor is intentionally limited to the named headers in this release.
When updating the pin, review the diff, declaration counts and behavior notes.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
from zipfile import ZipFile

VERSION = "0.1.10"
DIGEST = "24e4071653e581be72a5a283db542453680f10b52219e8dbe7eb9303d6f43c38"
OUTPUT = Path(__file__).resolve().parents[1] / "src/data/sdk.json"


def extract(archive):
    def header(name, folder="sdk"):
        source = archive.read(f"{folder}/include/arclet/{name}.h").decode()
        # Usage markers only tag calls for the build report; show plain inline.
        source = source.replace("ARCLET_INPUT_INLINE", "inline")
        if name == "arclet_2d":
            source = re.sub(r"namespace detail \{.*?\}\s*// namespace detail", "", source, flags=re.S)
        return re.sub(r"/\*[\s\S]*?\*/|//.*", "", source)

    api = header("system_api", "engine")
    table = api.split("typedef struct SystemApi {")[1].split("} SystemApi;")[0]
    # Preserve the C function-pointer syntax; don't invent C++ overloads.
    entries = {}
    for member in table.split(";"):
        slot = re.search(r"\(\*(\w+)\)", member)
        if slot:
            entries[slot[1]] = " ".join(member.split()) + ";"
        elif member.strip() not in ("", "uint16_t abi_major", "uint16_t abi_minor"):
            raise ValueError(f"Unrecognized API member: {member}")
    if len(entries) != 92:
        raise ValueError(f"Unexpected SystemApi count: {len(entries)}")
    for source in [api, header("memory", "engine"), header("local", "engine")]:
        for struct in re.finditer(r"typedef struct[^{}]*\{[^{}]*\}\s+(\w+);", source):
            if struct[1] == "SystemApi":
                continue  # Table members already have individual entries.
            entries[struct[1]] = "\n".join(line.rstrip() for line in struct[0].splitlines())
    # Results of the Cloud Data, matchmaking and Runtime instance clients.
    for filename, name in [("database_abi", "ArcDatabaseResult"), ("queue_wire", "ArcQueueResult"),
                           ("instance_wire", "ArcInstanceResult")]:
        struct = re.search(r"typedef struct " + name + r" \{[^{}]*\}\s+" + name + ";", header(filename, "engine"))
        if not struct:
            raise ValueError(f"Check record {name}")
        entries[name] = "\n".join(line.rstrip() for line in struct[0].splitlines())

    def functions(source, scope="", indent=0):
        # Public functions only, no nested bodies. Keep template parameters,
        # defaults, const qualifiers, overloads and the public constructor.
        pat = (rf"^ {{{indent}}}((?:template\s*<[^>]+>\s*)?(?:[\w*&]+ )*"
               r"[*&]?(\w+)\([^()]*\)(?: const)?)\s*(?=[:;{])")
        for matched in re.finditer(pat, source, re.M):
            signature, name = matched.groups()
            decl = " ".join(signature.split()) + ";"
            key = scope + name
            entries[key] = (entries[key] + "\n" if key in entries else "") + decl

    def methods(source, names):
        for name in names:
            content = re.split(r"(?:class|struct) " + name + r"\b[^{]*\{", source, 1)[1]
            content = content.split("\n};", 1)[0].split("public:")[-1].split("private:")[0]
            functions(content, name + ".", 2)

    functions(api.split("} SystemApi;")[1])
    functions(header("arclet"), "arc.")
    methods(header("arclet"), ["Achievement"])
    d2 = header("arclet_2d")
    functions(d2, "d2.")
    methods(d2, ["Animation", "Camera", "MoveResult", "Motion"])
    functions(header("game_ui"), "game_ui.")
    methods(header("game_ui"), ["Painter", "Input", "InputGate", "ListState", "Toggle", "Steps", "Confirm"])
    functions(header("jet"), "jet.")
    methods(header("jet"), ["View"])
    for filename, names in [
        ("sessions", ["Sessions"]), ("services", ["Services"]),
        ("netcode", ["NetTransform", "NetVar", "NetObject"]),
        ("database", ["Database"]), ("files", ["Files"]),
        ("matchmaking", ["Matchmaking"]), ("runtime_instances", ["RuntimeInstances"]),
    ]:
        methods(header(filename), names)
    for filename, prefix, names in [
        ("arclet_2d", "d2", "Rect ActorSprite"),
        ("game_ui", "game_ui", "Rect Theme Image Restore Entry Event"),
        ("jet", "jet", "Point Pose Vertex Texture Material Light Face Mesh Instance Scene Keyframe Bone BoneWeights SkinTransform Skeleton SkinWorkspace TranslucentFace Translucency DirectionalShadow ShadowPlane EffectBuffer"),
        ("sessions", "arc", "SessionOptions"),
    ]:
        for name in names.split():
            record = re.search(r"struct " + name + r" \{.*?\};(?=\s*(?:$|\n(?:\S|\n)))", header(filename), re.S)
            if not record or "(" in record[0] or record[0].count("struct ") != 1:
                raise ValueError(f"Check record {name}")
            entries[prefix + "." + name] = "\n".join(line.rstrip() for line in record[0].splitlines())
    # Keep enum choices and aliases next to their consuming APIs in the index.
    for source, prefix in [(d2, "d2"), (header("jet"), "jet"), (header("game_ui"), "game_ui")]:
        for match in re.finditer(r"^enum (?:class )?(\w+)(?:\s*:[^{}]*)?\s*\{[^{}]*\};", source, re.M):
            entries[prefix + "." + match[1]] = match[0]
    entries["jet.Camera"] = re.search(r"^using Camera = Pose;", header("jet"), re.M)[0]
    # The archive is immutable, but the live reference should not teach
    # removed network operations or expose them through the symbol index.
    for retired in ("read", "write", "erase", "list"):
        entries.pop(f"Services.{retired}", None)
    return entries


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--check", action="store_true", help="compare without writing")
    args = parser.parse_args()
    if sha256(args.archive.read_bytes()).hexdigest() != DIGEST:
        parser.error(f"Expected the official arclet-sdk-{VERSION}.zip")
    with ZipFile(args.archive) as archive:
        if json.loads(archive.read("sdk.json"))["version"] != VERSION:
            parser.error("Wrong SDK version")
        entries = extract(archive)
    content = json.dumps({"sdk": VERSION, "sha256": DIGEST, "declarations": entries}, indent=2) + "\n"
    if args.check:
        if OUTPUT.read_text() != content:
            parser.error("Stale SDK snapshot")
    else:
        OUTPUT.write_text(content)
    print(f"SDK {VERSION}: {len(entries)} declaration groups")


if __name__ == "__main__":
    main()
