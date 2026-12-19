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

VERSION = "0.1.12"
DIGEST = "81e700b01e7bef1c57dcac41eaa26b370d8e76421f7befc1bf5afc81b463cc54"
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
    if len(entries) != 103:
        raise ValueError(f"Unexpected SystemApi count: {len(entries)}")
    # render3d.h gives C++ its field defaults through a macro: show them as written in C++.
    r3d = re.sub(r" ARC_R3D_DEFAULT\(((?:[^()]|\([^()]*\))*)\)", r" = \1", header("render3d", "engine"))
    for source in [api, header("memory", "engine"), header("local", "engine"), r3d]:
        pattern = r"typedef struct (\w+) \{.*?\} \1;" if source is r3d else r"typedef struct[^{}]*\{[^{}]*\}\s+(\w+);"
        for struct in re.finditer(pattern, source, re.S):
            # Table members have their own entries; the driver side of render3d is not for games.
            if struct[1] in ("SystemApi", "ArcDriverHost", "ArcRender3d"):
                continue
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
    functions(header("r3d"), "r3d.")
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
        ("r3d", "r3d", "Keyframe Bone BoneWeights SkinTransform Skeleton SkinWorkspace"),
        ("sessions", "arc", "SessionOptions"),
    ]:
        for name in names.split():
            record = re.search(r"struct " + name + r" \{.*?\};(?=\s*(?:$|\n(?:\S|\n)))", header(filename), re.S)
            if not record or "(" in record[0] or record[0].count("struct ") != 1:
                raise ValueError(f"Check record {name}")
            entries[prefix + "." + name] = "\n".join(line.rstrip() for line in record[0].splitlines())
    # Keep enum choices and aliases next to their consuming APIs in the index.
    for source, prefix in [(d2, "d2"), (header("r3d"), "r3d"), (header("game_ui"), "game_ui")]:
        for match in re.finditer(r"^enum (?:class )?(\w+)(?:\s*:[^{}]*)?\s*\{[^{}]*\};", source, re.M):
            entries[prefix + "." + match[1]] = match[0]
    # arc::r3d names the C records of render3d.h; one alias group links them to the index.
    aliases = re.findall(r"^using \w+ = Arc\w+;", header("r3d"), re.M)
    if len(aliases) != 12:
        raise ValueError(f"Check the r3d aliases: {len(aliases)}")
    entries["r3d.aliases"] = "\n".join(aliases)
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
